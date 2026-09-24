import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import find from 'lodash/find';
import findIndex from 'lodash/findIndex';
import flatMap from 'lodash/flatMap';
import some from 'lodash/some';
import { queryKeys } from '../constants/queryKeys';
import {
  REACT_QUERY_CONFIG,
  REALTIME_QUERY_SYNC_SCOPES,
} from '../constants/reactQuery';
import {
  MESSAGE_EVENT_TYPES,
  MESSAGE_TRANSFER_STATUS,
} from '../constants/messages';
import type {
  ConversationResponse,
  MessagePageResponse,
  MessageResponse,
} from '../types/response';
import type { MessageNotificationData } from '../types/notification';

type MessageQuerySyncScope = {
  conversations: boolean;
  messages: boolean;
};

const pendingMessageConversationIds = new Set<string>();

let pendingConversationsSync = false;

let processingPromise: Promise<void> | null = null;

function isContentEvent(event: MessageNotificationData): boolean {
  return (
    event.eventType === MESSAGE_EVENT_TYPES.CREATED ||
    event.eventType === MESSAGE_EVENT_TYPES.UPDATED ||
    event.eventType === MESSAGE_EVENT_TYPES.DELETED
  );
}

function isTransferEvent(event: MessageNotificationData): boolean {
  return (
    event.eventType === MESSAGE_EVENT_TYPES.DELIVERED ||
    event.eventType === MESSAGE_EVENT_TYPES.READ
  );
}

function requiresCachedMessageFallback(
  message: MessageResponse | null | undefined,
  event: MessageNotificationData,
): boolean {
  if (!message || message.version > event.version) return false;

  return (
    message.version < event.version ||
    !message.transfer ||
    message.transfer.recipientCount !== 1
  );
}

function getTransferFallbackScope(
  queryClient: QueryClient,
  event: MessageNotificationData,
): MessageQuerySyncScope | null {
  if (!isTransferEvent(event)) return null;

  const messagePages = queryClient.getQueryData<
    InfiniteData<MessagePageResponse>
  >(queryKeys.messages(event.conversationId))?.pages;
  const conversations = queryClient.getQueryData<ConversationResponse[]>(
    queryKeys.conversations,
  );
  const messages = messagePages ? flatMap(messagePages, 'items') : undefined;
  const conversationLastMessage = find(conversations, {
    id: event.conversationId,
  })?.lastMessage;
  const scope = {
    messages: requiresCachedMessageFallback(
      find(messages, { id: event.messageId }),
      event,
    ),
    conversations: requiresCachedMessageFallback(
      conversationLastMessage?.id === event.messageId
        ? conversationLastMessage
        : null,
      event,
    ),
  };

  return scope.messages || scope.conversations ? scope : null;
}

function getContentFallbackScope(
  queryClient: QueryClient,
  event: MessageNotificationData,
  messagesCacheExists: boolean,
  conversationsCacheExists: boolean,
): MessageQuerySyncScope {
  const conversation = find(
    queryClient.getQueryData<ConversationResponse[]>(queryKeys.conversations),
    { id: event.conversationId },
  );

  return {
    messages: messagesCacheExists,
    conversations:
      conversationsCacheExists &&
      (event.eventType === MESSAGE_EVENT_TYPES.CREATED ||
        conversation?.lastMessage?.id === event.messageId),
  };
}

function createMessageSnapshot(
  event: MessageNotificationData,
): MessageResponse | null {
  if (!event.snapshot) return null;

  return {
    id: event.messageId,
    conversationId: event.conversationId,
    senderId: event.senderId,
    replyToMessageId: event.snapshot.replyToMessageId,
    clientMessageId: event.snapshot.clientMessageId,
    messageType: event.snapshot.messageType,
    content: event.snapshot.content,
    status: event.snapshot.status,
    version: event.version,
    transfer: null,
    createdAt: event.snapshot.createdAt,
    editedAt: event.snapshot.editedAt,
    deletedAt: event.snapshot.deletedAt,
    sentByCurrentUser: false,
  };
}

function updateTransferStatus(
  message: MessageResponse,
  event: MessageNotificationData,
): MessageResponse {
  if (message.id !== event.messageId || !message.transfer) return message;
  if (message.version > event.version) return message;
  if (message.version < event.version) return message;

  if (event.eventType === MESSAGE_EVENT_TYPES.READ) {
    return {
      ...message,
      transfer: {
        ...message.transfer,
        status: MESSAGE_TRANSFER_STATUS.READ,
        deliveredCount: message.transfer.recipientCount,
        readCount: message.transfer.recipientCount,
      },
    };
  }

  if (
    event.eventType === MESSAGE_EVENT_TYPES.DELIVERED &&
    message.transfer.status !== MESSAGE_TRANSFER_STATUS.READ
  ) {
    return {
      ...message,
      transfer: {
        ...message.transfer,
        status: MESSAGE_TRANSFER_STATUS.DELIVERED,
        deliveredCount: message.transfer.recipientCount,
      },
    };
  }

  return message;
}

function updateMessageFromEvent(
  message: MessageResponse,
  event: MessageNotificationData,
  snapshot: MessageResponse | null,
): MessageResponse {
  if (message.id !== event.messageId) return message;

  if (snapshot) {
    return message.version > snapshot.version ? message : snapshot;
  }

  return updateTransferStatus(message, event);
}

function patchMessagesCache(
  queryClient: QueryClient,
  event: MessageNotificationData,
  snapshot: MessageResponse | null,
): void {
  queryClient.setQueryData<InfiniteData<MessagePageResponse>>(
    queryKeys.messages(event.conversationId),
    current => {
      if (!current) return current;

      const pageIndex = findIndex(current.pages, page =>
        some(page.items, { id: event.messageId }),
      );

      if (
        pageIndex < 0 &&
        snapshot &&
        event.eventType === MESSAGE_EVENT_TYPES.CREATED
      ) {
        return {
          ...current,
          pages: current.pages.map((page, index) =>
            index === 0 ? { ...page, items: [snapshot, ...page.items] } : page,
          ),
        };
      }

      if (pageIndex < 0) return current;

      const page = current.pages[pageIndex];
      const messageIndex = findIndex(page.items, { id: event.messageId });
      const message = page.items[messageIndex];
      const updatedMessage = updateMessageFromEvent(message, event, snapshot);

      if (updatedMessage === message) return current;

      const items = [...page.items];
      items[messageIndex] = updatedMessage;

      const pages = [...current.pages];
      pages[pageIndex] = { ...page, items };

      return { ...current, pages };
    },
  );
}

function patchConversationsCache(
  queryClient: QueryClient,
  event: MessageNotificationData,
  snapshot: MessageResponse | null,
): boolean {
  let conversationFound = false;

  queryClient.setQueryData<ConversationResponse[]>(
    queryKeys.conversations,
    current => {
      if (!current) return current;

      const conversationIndex = findIndex(current, {
        id: event.conversationId,
      });
      if (conversationIndex < 0) return current;

      conversationFound = true;
      const conversation = current[conversationIndex];
      let lastMessage = conversation.lastMessage;
      let unreadCount = conversation.unreadCount;

      if (snapshot && event.eventType === MESSAGE_EVENT_TYPES.CREATED) {
        lastMessage = snapshot;
        unreadCount += 1;
      } else if (lastMessage?.id === event.messageId) {
        lastMessage = updateMessageFromEvent(lastMessage, event, snapshot);
      }

      if (
        lastMessage === conversation.lastMessage &&
        unreadCount === conversation.unreadCount
      ) {
        return current;
      }

      const updatedConversation = {
        ...conversation,
        lastMessage,
        unreadCount,
        lastMessageAt:
          event.eventType === MESSAGE_EVENT_TYPES.CREATED && snapshot
            ? snapshot.createdAt
            : conversation.lastMessageAt,
      };

      if (event.eventType !== MESSAGE_EVENT_TYPES.CREATED) {
        return current.map((item, index) =>
          index === conversationIndex ? updatedConversation : item,
        );
      }

      return [
        updatedConversation,
        ...current.filter((_, index) => index !== conversationIndex),
      ];
    },
  );

  return conversationFound;
}

export function synchronizeMessageEvent(
  queryClient: QueryClient,
  event: MessageNotificationData,
): Promise<void> {
  const messagesCacheExists =
    queryClient.getQueryData(queryKeys.messages(event.conversationId)) !==
    undefined;
  const conversationsCacheExists =
    queryClient.getQueryData(queryKeys.conversations) !== undefined;
  const snapshot = createMessageSnapshot(event);
  const transferFallbackScope = getTransferFallbackScope(queryClient, event);

  if (transferFallbackScope) {
    return synchronizeMessageQueries(
      queryClient,
      event.conversationId,
      transferFallbackScope,
    );
  }

  if (isContentEvent(event) && !snapshot) {
    const contentFallbackScope = getContentFallbackScope(
      queryClient,
      event,
      messagesCacheExists,
      conversationsCacheExists,
    );

    return contentFallbackScope.messages || contentFallbackScope.conversations
      ? synchronizeMessageQueries(
          queryClient,
          event.conversationId,
          contentFallbackScope,
        )
      : Promise.resolve();
  }

  patchMessagesCache(queryClient, event, snapshot);
  const conversationFound = patchConversationsCache(
    queryClient,
    event,
    snapshot,
  );

  if (
    event.eventType === MESSAGE_EVENT_TYPES.CREATED &&
    conversationsCacheExists &&
    !conversationFound
  ) {
    return synchronizeMessageQueries(
      queryClient,
      event.conversationId,
      REALTIME_QUERY_SYNC_SCOPES.CONVERSATIONS_ONLY,
    );
  }

  return Promise.resolve();
}

async function processPendingQueries(queryClient: QueryClient): Promise<void> {
  while (pendingConversationsSync || pendingMessageConversationIds.size > 0) {
    const shouldSyncConversations = pendingConversationsSync;
    const conversationIds = [...pendingMessageConversationIds];

    pendingConversationsSync = false;
    pendingMessageConversationIds.clear();

    try {
      await Promise.all([
        ...(shouldSyncConversations
          ? [
              queryClient.invalidateQueries({
                queryKey: queryKeys.conversations,
                refetchType: REACT_QUERY_CONFIG.REALTIME_REFETCH_TYPE,
              }),
            ]
          : []),
        ...conversationIds.map(conversationId =>
          queryClient.invalidateQueries({
            queryKey: queryKeys.messages(conversationId),
            refetchType: REACT_QUERY_CONFIG.REALTIME_REFETCH_TYPE,
          }),
        ),
      ]);
    } catch (error) {
      pendingConversationsSync ||= shouldSyncConversations;
      conversationIds.forEach(conversationId => {
        pendingMessageConversationIds.add(conversationId);
      });

      throw error;
    }
  }
}

export function synchronizeMessageQueries(
  queryClient: QueryClient,
  conversationId: string,
  scope: MessageQuerySyncScope = REALTIME_QUERY_SYNC_SCOPES.FULL,
): Promise<void> {
  pendingConversationsSync ||= scope.conversations;

  if (scope.messages) {
    pendingMessageConversationIds.add(conversationId);
  }

  if (processingPromise) {
    return processingPromise;
  }

  const processing = processPendingQueries(queryClient).finally(() => {
    if (processingPromise === processing) {
      processingPromise = null;
    }
  });

  processingPromise = processing;

  return processing;
}

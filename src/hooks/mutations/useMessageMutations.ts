import {
  type InfiniteData,
  type QueryClient,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import find from 'lodash/find';
import {
  createMessage,
  deleteMessage,
  markConversationRead,
  updateMessage,
} from '../../api/messages';
import {
  MESSAGE_TRANSFER_STATUS,
  MESSAGE_QUERY_FALLBACK,
  MESSAGE_STATUS,
  MESSAGE_TYPES,
} from '../../constants/messages';
import { queryKeys } from '../../constants/queryKeys';
import { synchronizeConversation } from '../../services/conversationSync';
import { FIREBASE_MESSAGING_LOGS } from '../../constants/firebaseMessaging';
import { REACT_QUERY_CONFIG } from '../../constants/reactQuery';
import {
  prependHistoryMessage,
  updateHistoryMessages,
} from '../../services/messageHistoryCache';
import type { MessageCreateRequest } from '../../types/request';
import type {
  MessagePageResponse,
  MessageResponse,
} from '../../types/response';

function isSameCachedMessage(
  message: MessageResponse,
  updatedMessage: MessageResponse,
  optimisticClientMessageId?: string,
): boolean {
  if (message.id === updatedMessage.id) {
    return true;
  }

  return (
    optimisticClientMessageId !== undefined &&
    message.clientMessageId === optimisticClientMessageId
  );
}

type CachedMessageUpdateOptions = {
  optimisticClientMessageId?: string;
  prependIfMissing?: boolean;
};

function mergeTransferStatus(
  cachedMessage: MessageResponse,
  updatedMessage: MessageResponse,
): MessageResponse {
  const cachedStatus = cachedMessage.transfer?.status;
  const updatedStatus = updatedMessage.transfer?.status;
  const cachedStatusIsNewer =
    cachedStatus === MESSAGE_TRANSFER_STATUS.READ ||
    (cachedStatus === MESSAGE_TRANSFER_STATUS.DELIVERED &&
      updatedStatus === MESSAGE_TRANSFER_STATUS.SENT);

  return cachedStatusIsNewer
    ? { ...updatedMessage, transfer: cachedMessage.transfer }
    : updatedMessage;
}

function updateCachedMessage(
  queryClient: QueryClient,
  conversationId: string,
  updatedMessage: MessageResponse,
  options: CachedMessageUpdateOptions = {},
): void {
  queryClient.setQueryData<InfiniteData<MessagePageResponse>>(
    queryKeys.messages(conversationId),
    current => {
      if (!current) return current;

      let messageFound = false;
      const updated = updateHistoryMessages(current, message => {
        if (
          !isSameCachedMessage(
            message,
            updatedMessage,
            options.optimisticClientMessageId,
          )
        ) {
          return message;
        }

        messageFound = true;
        return mergeTransferStatus(message, updatedMessage);
      });

      if (options.prependIfMissing && !messageFound && updated.pages[0]) {
        return prependHistoryMessage(updated, updatedMessage);
      }

      return updated;
    },
  );
}

function removeOptimisticMessage(
  queryClient: QueryClient,
  conversationId: string,
  clientMessageId: string,
): void {
  queryClient.setQueryData<InfiniteData<MessagePageResponse>>(
    queryKeys.messages(conversationId),
    current =>
      current && {
        ...current,
        pages: current.pages.map(page => ({
          ...page,
          items: page.items.filter(
            message => message.clientMessageId !== clientMessageId,
          ),
        })),
      },
  );
}

export function useSendMessageMutation(conversationId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: MessageCreateRequest) =>
      createMessage({ conversationId: conversationId!, request }),
    onMutate: request => {
      if (!conversationId) return;
      const key = queryKeys.messages(conversationId);
      const optimistic: MessageResponse = {
        id: request.clientMessageId,
        conversationId,
        senderId: MESSAGE_QUERY_FALLBACK.OPTIMISTIC_SENDER,
        replyToMessageId: request.replyToMessageId ?? null,
        clientMessageId: request.clientMessageId,
        messageType: request.messageType ?? MESSAGE_TYPES.TEXT,
        content: request.content,
        status: MESSAGE_STATUS.CREATED,
        version: 1,
        transfer: {
          status: MESSAGE_TRANSFER_STATUS.SENT,
          recipientCount: 1,
          deliveredCount: 0,
          readCount: 0,
        },
        recipientTransferStatus: null,
        createdAt: new Date().toISOString(),
        editedAt: null,
        deletedAt: null,
        sentByCurrentUser: true,
      };
      queryClient.setQueryData<InfiniteData<MessagePageResponse>>(
        key,
        current => {
          if (!current) {
            return {
              pageParams: [{}],
              pages: [
                { items: [optimistic], nextCursor: null, hasMore: false },
              ],
            };
          }
          return prependHistoryMessage(current, optimistic);
        },
      );
    },
    onError: (_error, request) => {
      if (!conversationId) return;
      removeOptimisticMessage(
        queryClient,
        conversationId,
        request.clientMessageId,
      );
    },
    onSuccess: (message, request) => {
      if (!conversationId) return;
      updateCachedMessage(queryClient, conversationId, message, {
        optimisticClientMessageId: request.clientMessageId,
        prependIfMissing: true,
      });
    },
  });
}

export function useUpdateMessageMutation(conversationId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      messageId,
      content,
    }: {
      messageId: string;
      content: string;
    }) => updateMessage({ messageId, content }),
    onSuccess: message => {
      if (!conversationId) return;
      updateCachedMessage(queryClient, conversationId, message);
    },
  });
}

export function useDeleteMessageMutation(conversationId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMessage,
    onSuccess: message => {
      if (!conversationId) return;
      updateCachedMessage(queryClient, conversationId, message);
    },
  });
}

export function useMarkConversationReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markConversationRead,
    onSuccess: async (_response, request) => {
      queryClient.setQueryData<InfiniteData<MessagePageResponse>>(
        queryKeys.messages(request.conversationId),
        current => {
          if (!current) return current;

          const targetPage = find(current.pages, page =>
            page.items.some(message => message.id === request.messageId),
          );
          const targetMessage = find(targetPage?.items, {
            id: request.messageId,
          });
          if (!targetMessage) return current;

          return updateHistoryMessages(current, message => {
            if (
              message.sentByCurrentUser ||
              message.recipientTransferStatus === MESSAGE_TRANSFER_STATUS.READ
            ) {
              return message;
            }

            const isBeforeTarget =
              message.createdAt < targetMessage.createdAt ||
              (message.createdAt === targetMessage.createdAt &&
                message.id <= targetMessage.id);

            return isBeforeTarget
              ? {
                  ...message,
                  recipientTransferStatus: MESSAGE_TRANSFER_STATUS.READ,
                }
              : message;
          });
        },
      );
      if (queryClient.getQueryData(queryKeys.conversations)) {
        try {
          await synchronizeConversation(queryClient, request.conversationId);
        } catch (error) {
          console.warn(FIREBASE_MESSAGING_LOGS.REALTIME_SYNC_FAILED, error);
          await queryClient.invalidateQueries({
            queryKey: queryKeys.conversations,
            refetchType: REACT_QUERY_CONFIG.MARK_STALE_REFETCH_TYPE,
          });
        }
      }
    },
  });
}

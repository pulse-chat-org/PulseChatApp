import {
  type InfiniteData,
  type QueryClient,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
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
import type { MessageCreateRequest } from '../../types/request';
import type {
  ConversationResponse,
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
      const pages = current.pages.map(page => ({
        ...page,
        items: page.items.map(message => {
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
          return updatedMessage;
        }),
      }));

      if (options.prependIfMissing && !messageFound && pages[0]) {
        pages[0] = {
          ...pages[0],
          items: [updatedMessage, ...pages[0].items],
        };
      }

      return { ...current, pages };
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
              pageParams: [undefined],
              pages: [
                { items: [optimistic], nextCursor: null, hasMore: false },
              ],
            };
          }
          return {
            ...current,
            pages: current.pages.map((page, index) =>
              index === 0
                ? { ...page, items: [optimistic, ...page.items] }
                : page,
            ),
          };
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
    onSuccess: (_response, request) => {
      queryClient.setQueryData<ConversationResponse[]>(
        queryKeys.conversations,
        current =>
          current?.map(conversation =>
            conversation.id === request.conversationId
              ? { ...conversation, unreadCount: 0 }
              : conversation,
          ),
      );
    },
  });
}

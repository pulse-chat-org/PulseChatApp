import { useQuery } from '@tanstack/react-query';
import {
  getConversationById,
  getConversations,
  getOrCreateDirectConversation,
} from '../../api/conversations';
import { MESSAGE_QUERY_FALLBACK } from '../../constants/messages';
import { queryKeys } from '../../constants/queryKeys';
import type { ConversationResponse } from '../../types/response';

export function useConversationsQuery() {
  return useQuery({
    queryKey: queryKeys.conversations,
    queryFn: ({ signal }) => getConversations(signal),
  });
}

export function useConversationByIdQuery(conversationId?: string) {
  return useQuery({
    queryKey: queryKeys.conversationById(
      conversationId ?? MESSAGE_QUERY_FALLBACK.UNKNOWN_CONVERSATION,
    ),
    queryFn: ({ signal }) => getConversationById(conversationId!, signal),
    enabled: Boolean(conversationId),
  });
}

export function useDirectConversationQuery({
  contactId,
  initialConversation,
}: {
  contactId?: string;
  initialConversation?: ConversationResponse;
}) {
  return useQuery({
    queryKey: queryKeys.conversation(
      contactId ??
        initialConversation?.id ??
        MESSAGE_QUERY_FALLBACK.UNKNOWN_CONVERSATION,
    ),
    queryFn: () => getOrCreateDirectConversation(contactId!),
    enabled: !initialConversation && Boolean(contactId),
    initialData: initialConversation,
  });
}

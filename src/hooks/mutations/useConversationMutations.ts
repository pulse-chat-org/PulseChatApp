import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getOrCreateDirectConversation } from '../../api/conversations';
import { queryKeys } from '../../constants/queryKeys';
import {
  findConversation,
  updateConversation,
  type ConversationListData,
} from '../../services/conversationQueryCache';

export function useOpenConversationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (contactId: string) => getOrCreateDirectConversation(contactId),
    onSuccess: conversation => {
      const cached = queryClient.getQueryData<ConversationListData>(
        queryKeys.conversations,
      );
      if (!findConversation(cached, conversation.id)) {
        return queryClient.invalidateQueries({
          queryKey: queryKeys.conversations,
          exact: true,
        });
      }
      queryClient.setQueryData<ConversationListData>(
        queryKeys.conversations,
        current => {
          return updateConversation(
            current,
            conversation.id,
            () => conversation,
          );
        },
      );
    },
  });
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import uniqBy from 'lodash/uniqBy';
import { getOrCreateDirectConversation } from '../../api/conversations';
import { queryKeys } from '../../constants/queryKeys';
import type { ConversationResponse } from '../../types/response';

export function useOpenConversationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (contactId: string) => getOrCreateDirectConversation(contactId),
    onSuccess: conversation => {
      queryClient.setQueryData<ConversationResponse[]>(
        queryKeys.conversations,
        current => {
          const conversations = current ?? [];
          return uniqBy([conversation, ...conversations], item => item.id);
        },
      );
    },
  });
}

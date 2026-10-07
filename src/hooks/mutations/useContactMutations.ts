import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addContact, removeContact } from '../../api/contacts';
import { queryKeys } from '../../constants/queryKeys';
import type { ContactRelationshipResponse } from '../../types/response';

type UnfriendVariables = {
  contactId: string;
  userId: string;
};

export function useAddFriendMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => addContact(userId),
    onSuccess: async (contacts, userId) => {
      const contact = contacts.find(item => item.contactUserId === userId);
      if (contact) {
        queryClient.setQueryData<ContactRelationshipResponse>(
          queryKeys.contactRelationship(userId),
          { contact },
        );
      }

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.contacts,
          exact: true,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.contactRelationship(userId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.contactRecommendations,
        }),
      ]);
    },
  });
}

export function useUnfriendMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ contactId }: UnfriendVariables) => removeContact(contactId),
    onSuccess: async (_data, { userId }) => {
      queryClient.setQueryData<ContactRelationshipResponse>(
        queryKeys.contactRelationship(userId),
        { contact: null },
      );

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.contacts,
          exact: true,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.contactRelationship(userId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.contactRecommendations,
        }),
      ]);
    },
  });
}

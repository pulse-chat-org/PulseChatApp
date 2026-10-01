export const queryKeys = {
  currentUserProfile: ['users', 'me'] as const,
  userProfile: (userId: string) => ['users', userId] as const,
  contacts: ['contacts'] as const,
  conversations: ['conversations'] as const,
  conversation: (contactId: string) =>
    ['conversation', 'direct', contactId] as const,
  conversationById: (conversationId: string) =>
    ['conversation', 'id', conversationId] as const,
  messagesRoot: ['messages'] as const,
  messages: (conversationId: string) => ['messages', conversationId] as const,
};

export const queryKeys = {
  signedAvatar: (userId: string | undefined, url: string | null | undefined) =>
    ['avatar', 'signed', userId ?? null, url ?? null] as const,
  presenceByUser: (userId: string) => ['presence', 'user', userId] as const,
  currentUserProfile: ['users', 'me'] as const,
  userProfile: (userId: string) => ['users', userId] as const,
  contacts: ['contacts', 'pages'] as const,
  contactRelationship: (userId: string) =>
    ['contacts', 'relationship', userId] as const,
  contactSearch: (query: string) => ['contacts', 'search', query] as const,
  contactRecommendations: ['contacts', 'recommendations'] as const,
  conversations: ['conversations', 'pages'] as const,
  conversationSearch: (query: string) =>
    ['conversations', 'search', query] as const,
  conversation: (contactId: string) =>
    ['conversation', 'direct', contactId] as const,
  conversationById: (conversationId: string) =>
    ['conversation', 'id', conversationId] as const,
  messagesRoot: ['messages'] as const,
  messages: (conversationId: string) => ['messages', conversationId] as const,
};

export const queryKeys = {
  contacts: ['contacts'] as const,
  conversations: ['conversations'] as const,
  conversation: (contactId: string) => ['conversation', 'direct', contactId] as const,
  messagesRoot: ['messages'] as const,
  messages: (conversationId: string) => ['messages', conversationId] as const,
};

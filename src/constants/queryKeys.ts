export const queryKeys = {
  contacts: ['contacts'] as const,
  messages: (scopeId: string) => ['messages', scopeId] as const,
};

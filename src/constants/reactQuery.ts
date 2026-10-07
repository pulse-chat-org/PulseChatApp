export const REACT_QUERY_CONFIG = {
  RETRY_COUNT: 1,
  STALE_TIME_MS: 30_000,
  REFETCH_ON_MOUNT: true,
  REFETCH_ON_RECONNECT: false,
  REFETCH_ON_WINDOW_FOCUS: false,
  REALTIME_REFETCH_TYPE: 'active',
  MARK_STALE_REFETCH_TYPE: 'none',
} as const;

export const QUERY_REFRESH_POLICY = {
  CONVERSATION_SYNC_DELAY_MS: 100,
  RELATIONSHIP_STALE_TIME_MS: 0,
  CONVERSATION_BOOTSTRAP_REFETCH_ON_MOUNT: false,
  CONVERSATION_BOOTSTRAP_STALE_TIME_MS: Infinity,
} as const;

export const REALTIME_QUERY_SYNC_SCOPES = {
  MESSAGES_ONLY: {
    conversations: false,
    messages: true,
  },
  FULL: {
    conversations: true,
    messages: true,
  },
  CONVERSATIONS_ONLY: {
    conversations: true,
    messages: false,
  },
} as const;

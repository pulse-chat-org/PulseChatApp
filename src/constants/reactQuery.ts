export const REACT_QUERY_CONFIG = {
  RETRY_COUNT: 1,
  STALE_TIME_MS: 30_000,
  REFETCH_ON_MOUNT: false,
  REFETCH_ON_RECONNECT: false,
  REFETCH_ON_WINDOW_FOCUS: false,
  REALTIME_REFETCH_TYPE: 'all',
} as const;

export const REALTIME_QUERY_SYNC_SCOPES = {
  FULL: {
    conversations: true,
    messages: true,
  },
  CONVERSATIONS_ONLY: {
    conversations: true,
    messages: false,
  },
} as const;

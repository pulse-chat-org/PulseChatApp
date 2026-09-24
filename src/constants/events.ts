export const APP_EVENTS = {
  SESSION_EXPIRED: 'pulse-chat:session-expired',
} as const;

export const APP_EVENT_LOGS = {
  ASYNC_HANDLER_FAILED: 'Unable to complete asynchronous app event handler',
} as const;

export const APP_STATE = {
  ACTIVE: 'active',
} as const;

export const BACK_ACTIONS = new Set(['GO_BACK', 'POP', 'POP_TO_TOP']);

export const BACK_HANDLER_EVENT = 'hardwareBackPress';

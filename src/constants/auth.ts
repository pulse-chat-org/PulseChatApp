export const AUTH_SCHEME = {
  BEARER_PREFIX: 'Bearer ',
} as const;

export const AUTH_STORAGE = {
  SERVICE: 'pulsechat_auth',
  USERNAME: 'auth',
  EXPIRED_SERVICE_SUFFIX: 'expired',
  EXPIRED_USERNAME: 'session',
  EXPIRED_VALUE: 'expired',
} as const;

export const AUTH_STATUS = {
  HYDRATING: 'hydrating',
  AUTHENTICATED: 'authenticated',
  GUEST: 'guest',
} as const;

export const LOGOUT_REASON = {
  MANUAL: 'manual',
  EXPIRED: 'expired',
} as const;

export const AUTH_LOGS = {
  SESSION_RESTORE_FAILED: 'Unable to restore the authenticated session',
} as const;

export const JWT_CONFIG = {
  SEGMENT_SEPARATOR: '.',
  PAYLOAD_INDEX: 1,
  BASE64_BLOCK_SIZE: 4,
  BASE64_PADDING: '=',
  MILLISECONDS_PER_SECOND: 1000,
} as const;
export const AUTH_REFRESH_REJECTED_STATUS = [400, 401, 403] as const;
export const AUTH_REFRESH_ERROR = 'Unable to refresh session. Please retry.';

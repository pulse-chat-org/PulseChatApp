export const AVATAR_COLORS = [
  '#E76F51',
  '#2A9D8F',
  '#457B9D',
  '#7B61A8',
  '#D97706',
  '#BE5A83',
  '#3A7D44',
  '#536DFE',
] as const;

export const AVATAR_SIZES = {
  READ_RECEIPT: 16,
  MINI: 32,
  DEFAULT: 48,
  PROFILE: 80,
} as const;

export const AVATAR_TEXT_SIZE_RATIO = 0.375;

export const AVATAR_SIGNING = {
  EXPIRES_PARAM: 'Expires',
  POLICY_PARAM: 'Policy',
  KEY_ID_PARAM: 'Key-Pair-Id',
  EXPIRY_POLICY_FIELD: 'AWS:EpochTime',
  MILLISECONDS_PER_SECOND: 1000,
  REFRESH_EARLY_MS: 30_000,
  RETRY_COOLDOWN_MS: 60_000,
  MAX_TIMER_MS: 2_147_483_647,
} as const;

export const AVATAR_THUMBNAILS = {
  PATH: '/users/avatar/v2/',
  SMALL_SIZE: 160,
  PROFILE_SIZE: 320,
  SMALL_SUFFIX: '.small.png',
  PROFILE_SUFFIX: '.profile.png',
} as const;

export const AVATAR_PRESENCE = {
  SIZE_RATIO: 0.25,
  MIN_SIZE: 6,
  MAX_SIZE: 16,
  BORDER_RATIO: 0.125,
  MIN_BORDER_WIDTH: 1,
  MAX_BORDER_WIDTH: 2,
} as const;

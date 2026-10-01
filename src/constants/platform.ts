export const PLATFORMS = {
  ANDROID: 'android',
  IOS: 'ios',
} as const;

export const PLATFORM_NAMES = {
  [PLATFORMS.ANDROID]: 'Android',
  [PLATFORMS.IOS]: 'iOS',
} as const;

export const ANDROID_NOTIFICATION_PERMISSION_API_LEVEL = 33;

export const IOS_NOTIFICATION_OPTIONS = ['alert', 'badge', 'sound'] as const;

export const APP_STATES = {
  ACTIVE: 'active',
} as const;

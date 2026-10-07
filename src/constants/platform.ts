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

export const KEYBOARD_AVOIDING_BEHAVIORS = {
  ANDROID: 'height',
  IOS: 'padding',
} as const;

export const KEYBOARD_EVENTS = {
  ANDROID_SHOW: 'keyboardDidShow',
  ANDROID_HIDE: 'keyboardDidHide',
  IOS_SHOW: 'keyboardWillShow',
  IOS_HIDE: 'keyboardWillHide',
} as const;

export const SCREEN_SAFE_AREA_EDGES = {
  KEYBOARD_HIDDEN: ['top', 'bottom'],
  KEYBOARD_VISIBLE: ['top'],
} as const;

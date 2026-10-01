export const APP_INSTANCE_STORAGE = {
  SERVICE: 'pulse-chat-app-instance',
  USERNAME: 'app-instance',
} as const;

export const DEVICE_STORAGE = {
  SERVICE: 'pulse-chat-backend-device',
  USERNAME: 'backend-device',
} as const;

export const APP_CACHE_STORAGE = {
  LAST_USERNAME: 'pulse-chat:last-username',
  PENDING_REALTIME_CONVERSATIONS: 'pulse-chat:pending-realtime-conversations',
  PENDING_NOTIFICATION_NAVIGATION: 'pulse-chat:pending-notification-navigation',
  ANDROID_NOTIFICATION_HISTORY_PREFIX:
    'pulse-chat:android-notification-history:',
} as const;

export const UUID_TEMPLATE = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx';

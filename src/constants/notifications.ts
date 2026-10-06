import { AndroidImportance } from '@notifee/react-native';

export const ANDROID_NOTIFICATION_CHANNELS = {
  MESSAGES: {
    ID: 'messages',
    NAME: 'Messages',
    IMPORTANCE: AndroidImportance.HIGH,
  },
} as const;

export const NOTIFICATION_IDS = {
  MESSAGE_PREFIX: 'conversation:',
} as const;

export const ANDROID_NOTIFICATION_HISTORY = {
  MAX_MESSAGES: 6,
} as const;

export const NOTIFICATION_PRESS_ACTIONS = {
  OPEN_CONVERSATION: 'open-conversation',
} as const;

export const ANDROID_NOTIFICATION_LAUNCH_ACTIVITIES = {
  DEFAULT: 'default',
} as const;

export const NOTIFICATION_ICONS = {
  SMALL: 'ic_notification',
} as const;

export const ANDROID_CONVERSATION_NOTIFICATIONS = {
  NATIVE_MODULE_NAME: 'ConversationNotification',
} as const;

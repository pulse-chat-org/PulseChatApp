import { AndroidImportance } from '@notifee/react-native';

export const ANDROID_NOTIFICATION_CHANNELS = {
  MESSAGES: {
    ID: 'messages',
    NAME: 'Messages',
    IMPORTANCE: AndroidImportance.HIGH,
  },
} as const;

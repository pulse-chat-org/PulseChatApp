import notifee from '@notifee/react-native';
import { Platform } from 'react-native';
import { ANDROID_NOTIFICATION_CHANNELS } from '../../../constants/notifications';

export async function initializeAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  const channel = ANDROID_NOTIFICATION_CHANNELS.MESSAGES;

  await notifee.createChannel({
    id: channel.ID,
    name: channel.NAME,
    importance: channel.IMPORTANCE,
    vibration: true,
    badge: true,
  });
}

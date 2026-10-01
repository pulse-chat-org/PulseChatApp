import { PermissionsAndroid, Platform } from 'react-native';
import {
  checkNotifications,
  requestNotifications,
  RESULTS,
} from 'react-native-permissions';
import {
  ANDROID_NOTIFICATION_PERMISSION_API_LEVEL,
  IOS_NOTIFICATION_OPTIONS,
  PLATFORMS,
} from '../../constants/platform';

async function requestAndroidPermission(): Promise<boolean> {
  if (Number(Platform.Version) < ANDROID_NOTIFICATION_PERMISSION_API_LEVEL) {
    return true;
  }

  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    {
      title: 'Enable notifications',
      message: 'Allow Pulse Chat to notify you about new messages.',
      buttonPositive: 'Allow',
      buttonNegative: 'Not now',
    },
  );

  return result === PermissionsAndroid.RESULTS.GRANTED;
}

async function requestIOSPermission(): Promise<boolean> {
  const current = await checkNotifications();

  if (current.status === RESULTS.GRANTED) {
    return true;
  }

  if (current.status === RESULTS.BLOCKED) {
    return false;
  }

  const requested = await requestNotifications([...IOS_NOTIFICATION_OPTIONS]);

  return requested.status === RESULTS.GRANTED;
}

export function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === PLATFORMS.IOS) {
    return requestIOSPermission();
  }

  return requestAndroidPermission();
}

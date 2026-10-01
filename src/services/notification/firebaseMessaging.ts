import {
  getMessaging,
  getToken,
  onTokenRefresh,
} from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import { registerDevice } from '../../api/devices';
import { FIREBASE_MESSAGING_LOGS } from '../../constants/firebaseMessaging';
import { PLATFORM_NAMES, PLATFORMS } from '../../constants/platform';
import { getAppInstanceId } from '../appInstance';
import { saveDeviceId } from '../deviceStorage';
import { requestNotificationPermission } from './notificationPermission';
import { initializeAndroidNotificationChannel } from './android/notificationChannel';

function getDeviceName(): string {
  const platformName =
    Platform.OS === PLATFORMS.IOS ? PLATFORM_NAMES.ios : PLATFORM_NAMES.android;

  return `${platformName} ${Platform.Version}`;
}

async function syncToken(fcmToken: string): Promise<void> {
  if (Platform.OS !== PLATFORMS.ANDROID && Platform.OS !== PLATFORMS.IOS) {
    return;
  }

  const appInstanceId = await getAppInstanceId();

  const device = await registerDevice({
    appInstanceId,
    deviceName: getDeviceName(),
    platform: Platform.OS,
    fcmToken,
  });

  await saveDeviceId(device.id);
}

export async function registerCurrentDevice(): Promise<void> {
  await initializeAndroidNotificationChannel();

  const permitted = await requestNotificationPermission();

  if (!permitted) {
    return;
  }

  const fcmToken = await getToken(getMessaging());

  await syncToken(fcmToken);
}

export function subscribeToTokenRefresh(): () => void {
  return onTokenRefresh(getMessaging(), async fcmToken => {
    try {
      await syncToken(fcmToken);
    } catch (error) {
      console.warn(FIREBASE_MESSAGING_LOGS.TOKEN_SYNC_FAILED, error);
    }
  });
}

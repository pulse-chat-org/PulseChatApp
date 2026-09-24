import {
  getAPNSToken,
  getMessaging,
  getToken,
  onTokenRefresh,
  registerDeviceForRemoteMessages,
} from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import { registerDevice } from '../api/devices';
import { APNS_TOKEN_RETRY } from '../constants/firebaseMessaging';
import { getAppInstanceId } from './appInstance';
import { saveDeviceId } from './deviceStorage';
import { requestNotificationPermission } from './notificationPermission';

function getDeviceName(): string {
  const platformName = Platform.OS === 'ios' ? 'iOS' : 'Android';

  return `${platformName} ${Platform.Version}`;
}

function delay(milliseconds: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

async function waitForAPNSToken(): Promise<void> {
  const messaging = getMessaging();

  for (let attempt = 0; attempt < APNS_TOKEN_RETRY.MAX_ATTEMPTS; attempt += 1) {
    if (await getAPNSToken(messaging)) {
      return;
    }

    await delay(APNS_TOKEN_RETRY.DELAY_MS);
  }

  throw new Error('APNs token was not available after remote notification registration');
}

async function syncToken(fcmToken: string): Promise<void> {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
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
  try {
    const permitted = await requestNotificationPermission();

    if (!permitted) {
      return;
    }

    const messaging = getMessaging();

    if (Platform.OS === 'ios') {
      await registerDeviceForRemoteMessages(messaging);
      await waitForAPNSToken();
    }

    const fcmToken = await getToken(messaging);

    await syncToken(fcmToken);
  } catch (error) {
    console.warn('Unable to register notification device', error);
  }
}

export function subscribeToTokenRefresh(): () => void {
  return onTokenRefresh(getMessaging(), async fcmToken => {
    try {
      await syncToken(fcmToken);
    } catch (error) {
      console.warn('Unable to synchronize refreshed FCM token', error);
    }
  });
}

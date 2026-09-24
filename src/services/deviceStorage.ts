import * as Keychain from 'react-native-keychain';
import { DEVICE_STORAGE } from '../constants/storage';

export async function saveDeviceId(deviceId: string): Promise<void> {
  await Keychain.setGenericPassword(DEVICE_STORAGE.USERNAME, deviceId, {
    service: DEVICE_STORAGE.SERVICE,
  });
}

export async function getStoredDeviceId(): Promise<string | null> {
  const stored = await Keychain.getGenericPassword({
    service: DEVICE_STORAGE.SERVICE,
  });

  return stored ? stored.password : null;
}

export async function clearStoredDeviceId(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: DEVICE_STORAGE.SERVICE,
  });
}

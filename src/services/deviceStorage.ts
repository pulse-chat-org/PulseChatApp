import * as Keychain from 'react-native-keychain';

const DEVICE_SERVICE = 'pulse-chat-backend-device';

export async function saveDeviceId(deviceId: string): Promise<void> {
  await Keychain.setGenericPassword('backend-device', deviceId, {
    service: DEVICE_SERVICE,
  });
}

export async function getStoredDeviceId(): Promise<string | null> {
  const stored = await Keychain.getGenericPassword({
    service: DEVICE_SERVICE,
  });

  return stored ? stored.password : null;
}

export async function clearStoredDeviceId(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: DEVICE_SERVICE,
  });
}

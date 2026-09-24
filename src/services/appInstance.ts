import * as Keychain from 'react-native-keychain';
import { APP_INSTANCE_STORAGE, UUID_TEMPLATE } from '../constants/storage';

function generateUuid(): string {
  return UUID_TEMPLATE.replace(/[xy]/g, value => {
    const random = Math.floor(Math.random() * 16);
    const result = value === 'x' ? random : 8 + (random % 4);

    return result.toString(16);
  });
}

export async function getAppInstanceId(): Promise<string> {
  const stored = await Keychain.getGenericPassword({
    service: APP_INSTANCE_STORAGE.SERVICE,
  });

  if (stored) {
    return stored.password;
  }

  const appInstanceId = generateUuid();

  await Keychain.setGenericPassword(
    APP_INSTANCE_STORAGE.USERNAME,
    appInstanceId,
    {
      service: APP_INSTANCE_STORAGE.SERVICE,
    },
  );

  return appInstanceId;
}

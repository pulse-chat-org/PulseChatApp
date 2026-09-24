import * as Keychain from 'react-native-keychain';

const APP_INSTANCE_SERVICE = 'pulse-chat-app-instance';

function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, value => {
    const random = Math.floor(Math.random() * 16);
    const result = value === 'x' ? random : 8 + (random % 4);

    return result.toString(16);
  });
}

export async function getAppInstanceId(): Promise<string> {
  const stored = await Keychain.getGenericPassword({
    service: APP_INSTANCE_SERVICE,
  });

  if (stored) {
    return stored.password;
  }

  const appInstanceId = generateUuid();

  await Keychain.setGenericPassword('app-instance', appInstanceId, {
    service: APP_INSTANCE_SERVICE,
  });

  return appInstanceId;
}

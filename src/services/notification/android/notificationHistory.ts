import {
  APP_ASYNC_STORAGE,
  readAppAsyncStorage,
  removeAppAsyncStorage,
  writeAppAsyncStorage,
} from '../../appAsyncStorage';
import type { AndroidNotificationHistoryMessage } from '../../../types/storage';

export type { AndroidNotificationHistoryMessage } from '../../../types/storage';

export async function getAndroidNotificationHistory(
  conversationId: string,
): Promise<AndroidNotificationHistoryMessage[]> {
  return (
    (await readAppAsyncStorage(
      APP_ASYNC_STORAGE.androidNotificationHistory(conversationId),
    )) ?? []
  );
}

export async function saveAndroidNotificationHistory(
  conversationId: string,
  messages: AndroidNotificationHistoryMessage[],
): Promise<void> {
  await writeAppAsyncStorage(
    APP_ASYNC_STORAGE.androidNotificationHistory(conversationId),
    messages,
  );
}

export async function clearAndroidNotificationHistory(
  conversationId: string,
): Promise<void> {
  await removeAppAsyncStorage(
    APP_ASYNC_STORAGE.androidNotificationHistory(conversationId),
  );
}

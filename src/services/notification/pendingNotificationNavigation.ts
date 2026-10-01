import {
  APP_ASYNC_STORAGE,
  readAppAsyncStorage,
  removeAppAsyncStorage,
  writeAppAsyncStorage,
} from '../appAsyncStorage';
import type { PendingNotificationNavigation } from '../../types/storage';

export async function savePendingNotificationNavigation(
  pending: PendingNotificationNavigation,
): Promise<void> {
  await writeAppAsyncStorage(
    APP_ASYNC_STORAGE.PENDING_NOTIFICATION_NAVIGATION,
    pending,
  );
}

export async function consumePendingNotificationNavigation(): Promise<PendingNotificationNavigation | null> {
  const pending = await readAppAsyncStorage(
    APP_ASYNC_STORAGE.PENDING_NOTIFICATION_NAVIGATION,
  );

  if (!pending) {
    return null;
  }

  await removeAppAsyncStorage(
    APP_ASYNC_STORAGE.PENDING_NOTIFICATION_NAVIGATION,
  );

  return pending;
}

import {
  APP_ASYNC_STORAGE,
  readAppAsyncStorage,
  writeAppAsyncStorage,
} from './appAsyncStorage';

export async function getLastUsername(): Promise<string | null> {
  try {
    return await readAppAsyncStorage(APP_ASYNC_STORAGE.LAST_USERNAME);
  } catch {
    return null;
  }
}

export async function saveLastUsername(username: string): Promise<void> {
  try {
    await writeAppAsyncStorage(APP_ASYNC_STORAGE.LAST_USERNAME, username);
  } catch {
    // A cache write failure must not fail a successful authentication.
  }
}

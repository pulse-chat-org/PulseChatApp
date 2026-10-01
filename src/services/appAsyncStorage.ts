import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_CACHE_STORAGE } from '../constants/storage';
import type {
  AndroidNotificationHistoryMessage,
  AndroidNotificationHistoryStorageKey,
  AppAsyncStorageKey,
  AppAsyncStorageSchema,
  PendingNotificationNavigation,
} from '../types/storage';

type AppAsyncStorageEntry<Key extends AppAsyncStorageKey> = {
  key: Key;
  deserialize: (stored: string) => AppAsyncStorageSchema[Key] | null;
  serialize: (value: AppAsyncStorageSchema[Key]) => string;
};

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string');
}

function isPendingNotificationNavigation(
  value: unknown,
): value is PendingNotificationNavigation {
  if (!value || typeof value !== 'object') return false;

  const pending = value as Partial<PendingNotificationNavigation>;

  return (
    typeof pending.eventId === 'string' &&
    pending.eventId.length > 0 &&
    typeof pending.conversationId === 'string' &&
    pending.conversationId.length > 0
  );
}

function isAndroidNotificationHistoryMessage(
  value: unknown,
): value is AndroidNotificationHistoryMessage {
  if (!value || typeof value !== 'object') return false;

  const message = value as Partial<AndroidNotificationHistoryMessage>;

  return (
    typeof message.messageId === 'string' &&
    typeof message.text === 'string' &&
    typeof message.timestamp === 'number' &&
    typeof message.senderId === 'string' &&
    typeof message.senderName === 'string' &&
    (typeof message.senderAvatarUrl === 'string' ||
      message.senderAvatarUrl === null)
  );
}

function parseJson<Value>(
  stored: string,
  isValue: (value: unknown) => value is Value,
): Value | null {
  try {
    const parsed: unknown = JSON.parse(stored);
    return isValue(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function createJsonEntry<Key extends AppAsyncStorageKey>(
  key: Key,
  isValue: (value: unknown) => value is AppAsyncStorageSchema[Key],
): AppAsyncStorageEntry<Key> {
  return {
    key,
    deserialize: stored => parseJson(stored, isValue),
    serialize: JSON.stringify,
  };
}

export const APP_ASYNC_STORAGE = {
  LAST_USERNAME: {
    key: APP_CACHE_STORAGE.LAST_USERNAME,
    deserialize: (stored: string) => stored,
    serialize: (value: string) => value,
  } satisfies AppAsyncStorageEntry<typeof APP_CACHE_STORAGE.LAST_USERNAME>,
  PENDING_REALTIME_CONVERSATIONS: createJsonEntry(
    APP_CACHE_STORAGE.PENDING_REALTIME_CONVERSATIONS,
    isStringArray,
  ),
  PENDING_NOTIFICATION_NAVIGATION: createJsonEntry(
    APP_CACHE_STORAGE.PENDING_NOTIFICATION_NAVIGATION,
    isPendingNotificationNavigation,
  ),
  androidNotificationHistory: (
    conversationId: string,
  ): AppAsyncStorageEntry<AndroidNotificationHistoryStorageKey> =>
    createJsonEntry(
      `${APP_CACHE_STORAGE.ANDROID_NOTIFICATION_HISTORY_PREFIX}${conversationId}`,
      (value): value is AndroidNotificationHistoryMessage[] =>
        Array.isArray(value) &&
        value.every(isAndroidNotificationHistoryMessage),
    ),
} as const;

export async function readAppAsyncStorage<Key extends AppAsyncStorageKey>(
  entry: AppAsyncStorageEntry<Key>,
): Promise<AppAsyncStorageSchema[Key] | null> {
  const stored = await AsyncStorage.getItem(entry.key);
  return stored === null ? null : entry.deserialize(stored);
}

export async function writeAppAsyncStorage<Key extends AppAsyncStorageKey>(
  entry: AppAsyncStorageEntry<Key>,
  value: AppAsyncStorageSchema[Key],
): Promise<void> {
  await AsyncStorage.setItem(entry.key, entry.serialize(value));
}

export async function removeAppAsyncStorage<Key extends AppAsyncStorageKey>(
  entry: AppAsyncStorageEntry<Key>,
): Promise<void> {
  await AsyncStorage.removeItem(entry.key);
}

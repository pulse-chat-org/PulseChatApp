import { APP_CACHE_STORAGE } from '../../constants/storage';

export type PendingNotificationNavigation = {
  eventId: string;
  conversationId: string;
};

export type AndroidNotificationHistoryMessage = {
  messageId: string;
  text: string;
  timestamp: number;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string | null;
};

export type AndroidNotificationHistoryStorageKey =
  `${typeof APP_CACHE_STORAGE.ANDROID_NOTIFICATION_HISTORY_PREFIX}${string}`;

export type AppAsyncStorageSchema = {
  [APP_CACHE_STORAGE.LAST_USERNAME]: string;
  [APP_CACHE_STORAGE.PENDING_REALTIME_CONVERSATIONS]: string[];
  [APP_CACHE_STORAGE.PENDING_NOTIFICATION_NAVIGATION]: PendingNotificationNavigation;
} & Record<
  AndroidNotificationHistoryStorageKey,
  AndroidNotificationHistoryMessage[]
>;

export type AppAsyncStorageKey = keyof AppAsyncStorageSchema;

import { NativeModules } from 'react-native';
import { AVATAR_THUMBNAILS } from '../../../constants/avatar';
import { getAvatarThumbnailUrl } from '../../../utils/avatarUrl';
import { ANDROID_CONVERSATION_NOTIFICATIONS } from '../../../constants/notifications';
import type { AndroidNotificationHistoryMessage } from '../../../types/storage';

type ConversationNotificationNativeModule = {
  displayConversationNotification(
    notificationId: string,
    conversationId: string,
    senderName: string,
    senderAvatarUrl: string | null,
    messages: AndroidNotificationHistoryMessage[],
  ): Promise<void>;
  isConversationNotificationDisplayed(notificationId: string): Promise<boolean>;
  cancelConversationNotification(notificationId: string): Promise<void>;
};

const nativeModule = NativeModules[
  ANDROID_CONVERSATION_NOTIFICATIONS.NATIVE_MODULE_NAME
] as ConversationNotificationNativeModule;

export function displayConversationNotification(
  notificationId: string,
  conversationId: string,
  senderName: string,
  senderAvatarUrl: string | null,
  messages: AndroidNotificationHistoryMessage[],
): Promise<void> {
  return nativeModule.displayConversationNotification(
    notificationId,
    conversationId,
    senderName,
    senderAvatarUrl
      ? getAvatarThumbnailUrl(senderAvatarUrl, AVATAR_THUMBNAILS.PROFILE_SIZE)
      : null,
    messages,
  );
}

export function isConversationNotificationDisplayed(
  notificationId: string,
): Promise<boolean> {
  return nativeModule.isConversationNotificationDisplayed(notificationId);
}

export function cancelConversationNotification(
  notificationId: string,
): Promise<void> {
  return nativeModule.cancelConversationNotification(notificationId);
}

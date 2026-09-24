import type { QueryClient } from '@tanstack/react-query';
import type { RemoteMessage } from '@react-native-firebase/messaging';
import {
  FIREBASE_MESSAGING_LOGS,
  REALTIME_EVENT_OPERATIONS,
} from '../constants/firebaseMessaging';
import type { MessageNotificationData } from '../types/notification';
import { acknowledgeMessageNotification } from './messageNotification';
import { synchronizeMessageEvent } from './messageQuerySync';
import { parseMessageNotification } from './notificationParser';
import { processRealtimeEventOnce } from './realtimeEventRegistry';
import { queuePendingRealtimeSync } from './pendingRealtimeSync';

function parseRealtimeMessage(
  remoteMessage: RemoteMessage,
): MessageNotificationData | null {
  const event = parseMessageNotification(remoteMessage);

  if (!event) {
    console.warn(FIREBASE_MESSAGING_LOGS.INVALID_MESSAGE_PAYLOAD);
  }

  return event;
}

function acknowledgeRealtimeEvent(
  event: MessageNotificationData,
): Promise<void> {
  return processRealtimeEventOnce(
    event.eventId,
    () => acknowledgeMessageNotification(event),
    REALTIME_EVENT_OPERATIONS.ACKNOWLEDGE,
  );
}

function synchronizeRealtimeEvent(
  event: MessageNotificationData,
  queryClient: QueryClient,
): Promise<void> {
  return processRealtimeEventOnce(
    event.eventId,
    () => synchronizeMessageEvent(queryClient, event),
    REALTIME_EVENT_OPERATIONS.QUERY_SYNC,
  );
}

async function processActiveRealtimeEvent(
  event: MessageNotificationData,
  queryClient: QueryClient,
): Promise<void> {
  await Promise.all([
    acknowledgeRealtimeEvent(event),
    synchronizeRealtimeEvent(event, queryClient),
  ]);
}

export async function processForegroundMessage(
  remoteMessage: RemoteMessage,
  queryClient: QueryClient,
): Promise<void> {
  const event = parseRealtimeMessage(remoteMessage);

  if (!event) {
    return;
  }

  await processActiveRealtimeEvent(event, queryClient);
}

export async function processBackgroundMessage(
  remoteMessage: RemoteMessage,
): Promise<MessageNotificationData | null> {
  const event = parseRealtimeMessage(remoteMessage);

  if (!event) {
    return null;
  }

  await Promise.all([
    acknowledgeRealtimeEvent(event),
    queuePendingRealtimeSync(event.conversationId).catch(error => {
      console.warn(FIREBASE_MESSAGING_LOGS.PENDING_SYNC_STORAGE_FAILED, error);
    }),
  ]);

  return event;
}

export async function processOpenedMessage(
  remoteMessage: RemoteMessage,
  queryClient: QueryClient,
): Promise<MessageNotificationData | null> {
  const event = parseRealtimeMessage(remoteMessage);

  if (!event) {
    return null;
  }

  try {
    await processActiveRealtimeEvent(event, queryClient);
  } catch (error) {
    console.warn(FIREBASE_MESSAGING_LOGS.REALTIME_SYNC_FAILED, error);
  }

  return event;
}

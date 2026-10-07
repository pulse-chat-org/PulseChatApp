import type { QueryClient } from '@tanstack/react-query';
import type { RemoteMessage } from '@react-native-firebase/messaging';
import {
  FIREBASE_MESSAGING_LOGS,
  REALTIME_EVENT_OPERATIONS,
} from '../../constants/firebaseMessaging';
import type { MessageNotificationData } from '../../types/notification';
import { updateAndroidMessageNotification } from './android/synchronizeMessageNotification';
import { acknowledgeMessageDelivery } from './messageNotification';
import { syncMessageCachesFromEvent } from './messageQuerySync';
import { parseMessageEvent } from './notificationParser';
import { shareInFlightRealtimeOperation } from './realtimeEventRegistry';
import { queuePendingRealtimeSync } from './pendingRealtimeSync';

function parseIncomingMessage(
  remoteMessage: RemoteMessage,
): MessageNotificationData | null {
  const event = parseMessageEvent(remoteMessage);

  if (!event) {
    console.warn(FIREBASE_MESSAGING_LOGS.INVALID_MESSAGE_PAYLOAD);
  }

  return event;
}

function acknowledgeMessageDeliveryWhileInFlight(
  event: MessageNotificationData,
): Promise<void> {
  return shareInFlightRealtimeOperation(
    event.eventId,
    () => acknowledgeMessageDelivery(event),
    REALTIME_EVENT_OPERATIONS.ACKNOWLEDGE,
  );
}

function syncMessageCachesWhileInFlight(
  event: MessageNotificationData,
  queryClient: QueryClient,
): Promise<void> {
  return shareInFlightRealtimeOperation(
    event.eventId,
    () => syncMessageCachesFromEvent(queryClient, event),
    REALTIME_EVENT_OPERATIONS.QUERY_SYNC,
  );
}

function renderMessageNotification(
  event: MessageNotificationData,
): Promise<void> {
  return updateAndroidMessageNotification(event).catch(error => {
    console.warn(FIREBASE_MESSAGING_LOGS.REALTIME_SYNC_FAILED, error);
  });
}

async function handleActiveMessageEvent(
  event: MessageNotificationData,
  queryClient: QueryClient,
): Promise<void> {
  await Promise.all([
    acknowledgeMessageDeliveryWhileInFlight(event),
    syncMessageCachesWhileInFlight(event, queryClient),
  ]);
}

export async function handleForegroundNotification(
  remoteMessage: RemoteMessage,
  queryClient: QueryClient,
): Promise<void> {
  const event = parseIncomingMessage(remoteMessage);

  if (!event) {
    return;
  }

  await handleActiveMessageEvent(event, queryClient);
}

export async function handleBackgroundNotification(
  remoteMessage: RemoteMessage,
): Promise<MessageNotificationData | null> {
  const event = parseIncomingMessage(remoteMessage);

  if (!event) {
    return null;
  }

  await Promise.all([
    renderMessageNotification(event),
    acknowledgeMessageDeliveryWhileInFlight(event),
    queuePendingRealtimeSync(event.conversationId).catch(error => {
      console.warn(FIREBASE_MESSAGING_LOGS.PENDING_SYNC_STORAGE_FAILED, error);
    }),
  ]);

  return event;
}

export async function handleOpenedNotification(
  remoteMessage: RemoteMessage,
  queryClient: QueryClient,
): Promise<MessageNotificationData | null> {
  const event = parseIncomingMessage(remoteMessage);

  if (!event) {
    return null;
  }

  try {
    await syncMessageCachesWhileInFlight(event, queryClient);
  } catch (error) {
    console.warn(FIREBASE_MESSAGING_LOGS.REALTIME_SYNC_FAILED, error);
  }

  return event;
}

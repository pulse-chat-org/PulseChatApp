import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getInitialNotification,
  getMessaging,
  onNotificationOpenedApp,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import { navigationRef } from '../navigations';
import { NAVIGATION_EVENTS, SCREENS } from '../constants/navigation';
import { FIREBASE_MESSAGING_LOGS } from '../constants/firebaseMessaging';
import { handleOpenedNotification } from '../services/notification/messageRealtimeSync';
import { AppState, Platform } from 'react-native';
import notifee, { EventType, type Notification } from '@notifee/react-native';
import { APP_STATES, PLATFORMS } from '../constants/platform';
import { NOTIFICATION_PRESS_ACTIONS } from '../constants/notifications';
import { consumePendingNotificationNavigation } from '../services/notification/pendingNotificationNavigation';

export function useNotificationNavigation(enabled: boolean): void {
  const queryClient = useQueryClient();
  const pendingConversationIdRef = useRef<string | null>(null);
  const handledNotificationEventIdsRef = useRef(new Set<string>());

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;
    const messaging = getMessaging();
    const handledNotificationEventIds = handledNotificationEventIdsRef.current;
    const navigateToConversation = (conversationId: string) => {
      if (!active) {
        return;
      }

      if (!navigationRef.isReady()) {
        pendingConversationIdRef.current = conversationId;
        return;
      }

      pendingConversationIdRef.current = null;
      navigationRef.navigate(SCREENS.CHAT_SCREEN, { conversationId });
    };

    const openNotifeeNotification = (notification?: Notification): void => {
      const eventId = notification?.data?.eventId;
      const conversationId = notification?.data?.conversationId;

      if (
        typeof eventId !== 'string' ||
        typeof conversationId !== 'string' ||
        handledNotificationEventIds.has(eventId)
      ) {
        return;
      }

      handledNotificationEventIds.add(eventId);
      navigateToConversation(conversationId);
    };

    const openPendingNotification = async (): Promise<void> => {
      const pending = await consumePendingNotificationNavigation();

      if (!pending || handledNotificationEventIds.has(pending.eventId)) {
        return;
      }

      handledNotificationEventIds.add(pending.eventId);
      navigateToConversation(pending.conversationId);
    };

    const openConversation = async (
      remoteMessage: RemoteMessage | null,
    ): Promise<void> => {
      if (!remoteMessage) {
        return;
      }

      const event = await handleOpenedNotification(remoteMessage, queryClient);

      if (event) {
        navigateToConversation(event.conversationId);
      }
    };
    const unsubscribeNavigationReady = navigationRef.addListener(
      NAVIGATION_EVENTS.READY,
      () => {
        const conversationId = pendingConversationIdRef.current;

        if (conversationId) {
          navigateToConversation(conversationId);
        }
      },
    );
    const unsubscribe = onNotificationOpenedApp(
      messaging,
      async remoteMessage => {
        await openConversation(remoteMessage);
      },
    );

    const unsubscribeNotifee = notifee.onForegroundEvent(({ type, detail }) => {
      if (
        type === EventType.PRESS &&
        detail.pressAction?.id === NOTIFICATION_PRESS_ACTIONS.OPEN_CONVERSATION
      ) {
        openNotifeeNotification(detail.notification);
      }
    });

    getInitialNotification(messaging)
      .then(openConversation)
      .catch(error => {
        console.warn(
          FIREBASE_MESSAGING_LOGS.INITIAL_NOTIFICATION_FAILED,
          error,
        );
      });

    const appStateSubscription = AppState.addEventListener(
      'change',
      nextAppState => {
        if (
          Platform.OS === PLATFORMS.ANDROID &&
          nextAppState === APP_STATES.ACTIVE
        ) {
          openPendingNotification().catch(error => {
            console.warn(
              FIREBASE_MESSAGING_LOGS.NOTIFICATION_NAVIGATION_FAILED,
              error,
            );
          });
        }
      },
    );

    if (Platform.OS === PLATFORMS.ANDROID) {
      notifee
        .getInitialNotification()
        .then(initialNotification => {
          openNotifeeNotification(initialNotification?.notification);
          return openPendingNotification();
        })
        .catch(error => {
          console.warn(
            FIREBASE_MESSAGING_LOGS.NOTIFICATION_NAVIGATION_FAILED,
            error,
          );
        });
    }

    return () => {
      active = false;
      pendingConversationIdRef.current = null;
      unsubscribe();
      unsubscribeNavigationReady();
      unsubscribeNotifee();
      appStateSubscription.remove();
      handledNotificationEventIds.clear();
    };
  }, [enabled, queryClient]);
}

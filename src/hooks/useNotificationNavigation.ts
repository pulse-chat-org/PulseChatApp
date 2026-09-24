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
import { processOpenedMessage } from '../services/messageRealtimeSync';

export function useNotificationNavigation(enabled: boolean): void {
  const queryClient = useQueryClient();
  const pendingConversationIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;
    const messaging = getMessaging();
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
    const openConversation = async (
      remoteMessage: RemoteMessage | null,
    ): Promise<void> => {
      if (!remoteMessage) {
        return;
      }

      const event = await processOpenedMessage(remoteMessage, queryClient);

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

    getInitialNotification(messaging)
      .then(openConversation)
      .catch(error => {
        console.warn(
          FIREBASE_MESSAGING_LOGS.INITIAL_NOTIFICATION_FAILED,
          error,
        );
      });

    return () => {
      active = false;
      pendingConversationIdRef.current = null;
      unsubscribe();
      unsubscribeNavigationReady();
    };
  }, [enabled, queryClient]);
}

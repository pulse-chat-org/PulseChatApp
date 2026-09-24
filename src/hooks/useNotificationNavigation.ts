import { useEffect } from 'react';
import {
  getInitialNotification,
  getMessaging,
  onNotificationOpenedApp,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import { navigationRef } from '../navigations';
import { SCREENS } from '../navigations/constants';

function openConversation(remoteMessage: RemoteMessage | null): void {
  const conversationId = remoteMessage?.data?.conversationId;

  if (typeof conversationId !== 'string' || !navigationRef.isReady()) {
    return;
  }

  navigationRef.navigate(SCREENS.CHAT_SCREEN, { conversationId });
}

export function useNotificationNavigation(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const messaging = getMessaging();
    const unsubscribe = onNotificationOpenedApp(messaging, openConversation);

    getInitialNotification(messaging)
      .then(openConversation)
      .catch(error => {
        console.warn('Unable to read initial notification', error);
      });

    return unsubscribe;
  }, [enabled]);
}

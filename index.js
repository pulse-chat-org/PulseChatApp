import {
  getMessaging,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { handleBackgroundNotification } from './src/services/notification/messageRealtimeSync';
import { FIREBASE_MESSAGING_LOGS } from './src/constants/firebaseMessaging';
import notifee, { EventType } from '@notifee/react-native';
import { NOTIFICATION_PRESS_ACTIONS } from './src/constants/notifications';
import { savePendingNotificationNavigation } from './src/services/notification/pendingNotificationNavigation';

setBackgroundMessageHandler(getMessaging(), async remoteMessage => {
  try {
    await handleBackgroundNotification(remoteMessage);
  } catch (error) {
    console.warn(FIREBASE_MESSAGING_LOGS.DELIVERY_ACK_FAILED, error);
  }
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (
    type !== EventType.PRESS ||
    detail.pressAction?.id !== NOTIFICATION_PRESS_ACTIONS.OPEN_CONVERSATION
  ) {
    return;
  }

  const eventId = detail.notification?.data?.eventId;
  const conversationId = detail.notification?.data?.conversationId;

  if (typeof eventId !== 'string' || typeof conversationId !== 'string') {
    return;
  }

  await savePendingNotificationNavigation({
    eventId,
    conversationId,
  });
});

AppRegistry.registerComponent(appName, () => App);

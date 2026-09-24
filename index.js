import {
  getMessaging,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { processBackgroundMessage } from './src/services/messageRealtimeSync';
import { FIREBASE_MESSAGING_LOGS } from './src/constants/firebaseMessaging';

setBackgroundMessageHandler(getMessaging(), async remoteMessage => {
  try {
    await processBackgroundMessage(remoteMessage);
  } catch (error) {
    console.warn(FIREBASE_MESSAGING_LOGS.DELIVERY_ACK_FAILED, error);
  }
});

AppRegistry.registerComponent(appName, () => App);

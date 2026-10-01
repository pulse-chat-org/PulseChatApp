import { useEffect } from 'react';
import { getMessaging, onMessage } from '@react-native-firebase/messaging';
import { useQueryClient } from '@tanstack/react-query';
import { FIREBASE_MESSAGING_LOGS } from '../constants/firebaseMessaging';
import { handleForegroundNotification } from '../services/notification/messageRealtimeSync';

export function useForegroundMessaging(enabled: boolean): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    return onMessage(getMessaging(), async remoteMessage => {
      try {
        await handleForegroundNotification(remoteMessage, queryClient);
      } catch (error) {
        console.warn(FIREBASE_MESSAGING_LOGS.REALTIME_SYNC_FAILED, error);
      }
    });
  }, [enabled, queryClient]);
}

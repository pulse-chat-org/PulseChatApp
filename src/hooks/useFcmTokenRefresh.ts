import { useEffect } from 'react';
import { subscribeToTokenRefresh } from '../services/notification/firebaseMessaging';

export function useFcmTokenRefresh(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    return subscribeToTokenRefresh();
  }, [enabled]);
}

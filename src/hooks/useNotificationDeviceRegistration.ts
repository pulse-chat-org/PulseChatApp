import { useEffect } from 'react';
import { FIREBASE_MESSAGING_LOGS } from '../constants/firebaseMessaging';
import { registerCurrentDevice } from '../services/notification/firebaseMessaging';

export function useNotificationDeviceRegistration(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    registerCurrentDevice().catch(error => {
      console.warn(FIREBASE_MESSAGING_LOGS.REGISTER_DEVICE_FAILED, error);
    });
  }, [enabled]);
}

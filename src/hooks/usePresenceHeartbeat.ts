import { useEffect } from 'react';
import { AppState } from 'react-native';
import { updateDevicePresence } from '../api/devices';
import { APP_STATE } from '../constants/events';
import { PRESENCE_CONFIG } from '../constants/presence';
import { getAppInstanceId } from '../services/appInstance';

async function sendPresenceHeartbeat(): Promise<void> {
  const appInstanceId = await getAppInstanceId();
  await updateDevicePresence(appInstanceId);
}

export function usePresenceHeartbeat(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;

    const heartbeat = () => {
      if (AppState.currentState !== APP_STATE.ACTIVE) return;
      sendPresenceHeartbeat().catch(() => undefined);
    };
    const interval = setInterval(
      heartbeat,
      PRESENCE_CONFIG.HEARTBEAT_INTERVAL_MS,
    );
    const subscription = AppState.addEventListener('change', state => {
      if (state === APP_STATE.ACTIVE) heartbeat();
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [enabled]);
}

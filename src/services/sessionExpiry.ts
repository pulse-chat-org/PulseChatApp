import { DeviceEventEmitter } from 'react-native';
import { APP_EVENT_LOGS, APP_EVENTS } from '../constants/events';

export function subscribeToSessionExpired(
  handler: () => void | Promise<void>,
): () => void {
  const listener = async () => {
    try {
      await handler();
    } catch (error) {
      console.warn(APP_EVENT_LOGS.ASYNC_HANDLER_FAILED, error);
    }
  };
  const subscription = DeviceEventEmitter.addListener(
    APP_EVENTS.SESSION_EXPIRED,
    listener,
  );

  return () => subscription.remove();
}

export function notifySessionExpired(): void {
  DeviceEventEmitter.emit(APP_EVENTS.SESSION_EXPIRED);
}

import {
  REALTIME_EVENT_CONFIG,
  REALTIME_EVENT_OPERATIONS,
} from '../../constants/firebaseMessaging';

type RealtimeEventHandler = () => Promise<void>;
type RealtimeEventOperation =
  (typeof REALTIME_EVENT_OPERATIONS)[keyof typeof REALTIME_EVENT_OPERATIONS];

const inFlightEvents = new Map<string, Promise<void>>();

export function shareInFlightRealtimeOperation(
  eventId: string,
  handler: RealtimeEventHandler,
  operation: RealtimeEventOperation = REALTIME_EVENT_OPERATIONS.DEFAULT,
): Promise<void> {
  const registryKey = `${operation}${REALTIME_EVENT_CONFIG.REGISTRY_KEY_SEPARATOR}${eventId}`;

  const currentProcessing = inFlightEvents.get(registryKey);

  if (currentProcessing) {
    return currentProcessing;
  }

  const processing = Promise.resolve()
    .then(handler)
    .finally(() => {
      inFlightEvents.delete(registryKey);
    });

  inFlightEvents.set(registryKey, processing);

  return processing;
}

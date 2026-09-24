import {
  REALTIME_EVENT_CONFIG,
  REALTIME_EVENT_OPERATIONS,
} from '../constants/firebaseMessaging';

type RealtimeEventHandler = () => Promise<void>;
type RealtimeEventOperation =
  (typeof REALTIME_EVENT_OPERATIONS)[keyof typeof REALTIME_EVENT_OPERATIONS];

const completedEventIds = new Set<string>();
const inFlightEvents = new Map<string, Promise<void>>();

function trimCompletedEvents(): void {
  while (completedEventIds.size > REALTIME_EVENT_CONFIG.MAX_PROCESSED_EVENTS) {
    const oldestEventId = completedEventIds.values().next().value;

    if (typeof oldestEventId !== 'string') {
      return;
    }

    completedEventIds.delete(oldestEventId);
  }
}

export function processRealtimeEventOnce(
  eventId: string,
  handler: RealtimeEventHandler,
  operation: RealtimeEventOperation = REALTIME_EVENT_OPERATIONS.DEFAULT,
): Promise<void> {
  const registryKey = `${operation}${REALTIME_EVENT_CONFIG.REGISTRY_KEY_SEPARATOR}${eventId}`;

  if (completedEventIds.has(registryKey)) {
    return Promise.resolve();
  }

  const currentProcessing = inFlightEvents.get(registryKey);

  if (currentProcessing) {
    return currentProcessing;
  }

  const processing = Promise.resolve()
    .then(handler)
    .then(() => {
      completedEventIds.add(registryKey);
      trimCompletedEvents();
    })
    .finally(() => {
      inFlightEvents.delete(registryKey);
    });

  inFlightEvents.set(registryKey, processing);

  return processing;
}

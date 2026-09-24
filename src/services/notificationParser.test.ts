import type { RemoteMessage } from '@react-native-firebase/messaging';
import { MESSAGE_EVENT_TYPES } from '../constants/messages';
import { parseMessageNotification } from './notificationParser';

const VALID_DATA = {
  eventId: 'event-id',
  eventType: MESSAGE_EVENT_TYPES.CREATED,
  aggregateId: 'aggregate-id',
  conversationId: 'conversation-id',
  messageId: 'message-id',
  senderId: 'sender-id',
  userId: 'user-id',
  messageType: 'TEXT',
  version: '2',
};

function createRemoteMessage(data?: Record<string, string>): RemoteMessage {
  return { data } as RemoteMessage;
}

describe('parseMessageNotification', () => {
  it('parses a valid message event', () => {
    expect(parseMessageNotification(createRemoteMessage(VALID_DATA))).toEqual({
      ...VALID_DATA,
      version: 2,
    });
  });

  it.each([
    ['missing data', undefined],
    ['missing event ID', { ...VALID_DATA, eventId: '' }],
    ['unknown event type', { ...VALID_DATA, eventType: 'UNKNOWN' }],
    ['invalid version', { ...VALID_DATA, version: 'invalid' }],
    ['non-positive version', { ...VALID_DATA, version: '0' }],
  ])('rejects %s', (_caseName, data) => {
    expect(parseMessageNotification(createRemoteMessage(data))).toBeNull();
  });
});

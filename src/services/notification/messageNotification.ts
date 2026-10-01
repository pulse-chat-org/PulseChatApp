import { markMessageDelivered } from '../../api/messages';
import { MESSAGE_EVENT_TYPES } from '../../constants/messages';
import type { MessageNotificationData } from '../../types/notification';

export async function acknowledgeMessageDelivery(
  event: MessageNotificationData,
): Promise<void> {
  if (event.eventType === MESSAGE_EVENT_TYPES.CREATED) {
    await markMessageDelivered({
      messageId: event.messageId,
      version: event.version,
    });
  }
}

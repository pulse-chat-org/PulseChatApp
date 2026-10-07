export const API_ERRORS = {
  USER_PROFILE_FETCH: 'Unable to fetch user profile',
  USER_PROFILE_UPDATE: 'Unable to update user profile',
  AUTH_TOKEN_MISSING: 'No authentication token found',
  CONTACTS_FETCH: 'Failed to fetch contacts',
  CONTACT_RECOMMENDATIONS_FETCH: 'Failed to fetch friend recommendations',
  CONTACT_ADD: 'Failed to add friend',
  CONTACT_REMOVE: 'Failed to remove friend',
  CONVERSATIONS_FETCH: 'Failed to fetch conversations',
  CONVERSATION_OPEN: 'Failed to open conversation',
  MESSAGES_FETCH: 'Failed to fetch messages',
  MESSAGE_SEND: 'Failed to send message',
  MESSAGE_UPDATE: 'Failed to update message',
  MESSAGE_DELETE: 'Failed to delete message',
  MESSAGE_DELIVERED: 'Failed to mark message as delivered',
  CONVERSATION_READ: 'Failed to mark conversation as read',
  DEVICE_REGISTER: 'Failed to register device',
  DEVICE_UNREGISTER: 'Failed to unregister device',
  DEVICE_PRESENCE: 'Failed to update device presence',
  AUTH_TOKENS_MISSING: 'Authentication response did not include tokens',
  MESSAGE_DELIVERY_CATCH_UP: 'Unable to catch up message deliveries',
  SESSION_EXPIRED: 'The authenticated session has expired',
} as const;

export const API_ERROR_NAMES = {
  SESSION_EXPIRED: 'SessionExpiredError',
} as const;

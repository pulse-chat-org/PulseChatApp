export const ALERT_MESSAGES = {
  REQUIRED_REGISTRATION_FIELDS: {
    title: 'Required',
    message: 'All fields are required.',
  },
  REQUIRED_LOGIN_FIELDS: {
    title: 'Required',
    message: 'Username and password are required.',
  },
  AUTHENTICATION_ERROR: {
    title: 'Authentication error',
    message: 'Authentication failed.',
  },
  CONTACTS_LOAD_ERROR: {
    title: 'Error',
    message: 'Failed to load contacts. Please login again.',
  },
  CONVERSATIONS_LOAD_ERROR: {
    title: 'Error',
    message: 'Failed to load conversations.',
  },
  CONVERSATION_OPEN_ERROR: {
    title: 'Chat unavailable',
    message: 'Could not open this conversation.',
  },
  MESSAGE_SEND_ERROR: {
    title: 'Send failed',
    message: 'Could not send message.',
  },
  LOGOUT_SUCCESS: {
    title: 'Logged out',
    message: 'You have been logged out successfully.',
  },
  LOGOUT_ERROR: {
    title: 'Logout failed',
    message: 'Could not log out. Please try again.',
  },
} as const;

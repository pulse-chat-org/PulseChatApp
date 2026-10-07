export const ALERT_MESSAGES = {
  AUTHENTICATION_ERROR: {
    title: 'Authentication error',
    message: 'Authentication failed.',
  },
  SESSION_EXPIRED: {
    title: 'Session expired',
    message: 'Your session has expired. Please log in again.',
  },
  CONTACTS_LOAD_ERROR: {
    title: 'Error',
    message: 'Failed to load contacts. Please login again.',
  },
  CONTACT_RECOMMENDATIONS_LOAD_ERROR: {
    title: 'Suggestions unavailable',
    message: 'Could not load suggested friends.',
  },
  CONTACT_ADD_ERROR: {
    title: 'Could not add friend',
    message: 'Please try again.',
  },
  CONTACT_REMOVE_CONFIRMATION: {
    title: 'Unfriend?',
    message: 'This person will be removed from your friends.',
  },
  CONTACT_REMOVE_ERROR: {
    title: 'Could not unfriend',
    message: 'Please try again.',
  },
  CONVERSATIONS_LOAD_ERROR: {
    title: 'Error',
    message: 'Failed to load conversations.',
  },
  CONVERSATION_OPEN_ERROR: {
    title: 'Chat unavailable',
    message: 'Could not open this conversation.',
  },
  USER_PROFILE_LOAD_ERROR: {
    title: 'Profile unavailable',
    message: 'Could not load this user profile.',
  },
  USER_PROFILE_UPDATE_ERROR: {
    title: 'Update failed',
    message: 'Could not update your profile.',
  },
  AVATAR_UPDATE_ERROR: {
    title: 'Avatar update failed',
    message: 'Could not update your avatar.',
  },
  AVATAR_TYPE_UNSUPPORTED: {
    title: 'Unsupported image',
    message: 'Please select a JPEG, PNG, or WebP image.',
  },
  MESSAGE_SEND_ERROR: {
    title: 'Send failed',
    message: 'Could not send message.',
  },
  MESSAGE_UPDATE_ERROR: {
    title: 'Update failed',
    message: 'Could not update message.',
  },
  MESSAGE_DELETE_ERROR: {
    title: 'Delete failed',
    message: 'Could not delete message.',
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

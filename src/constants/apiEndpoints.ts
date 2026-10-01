export const API_ENDPOINTS = {
  ADMIN_AUTH_REGISTER: '/api/admin/auth/register',
  ADMIN_AUTH_LOGIN: '/api/admin/auth/login',
  ADMIN_AUTH_REFRESH: '/api/admin/auth/refresh',
  ADMIN_AUTH_LOGOUT: '/api/admin/auth/logout',
  CONTACTS: '/api/contacts',
  MESSAGES: '/api/messages',
  CONVERSATIONS: '/api/conversations',
  DEVICES: '/api/devices',
  CURRENT_USER_PROFILE: '/api/users/me',
  USERS: '/api/users',
  MESSAGE_DELIVERY_CATCH_UP: '/api/messages/deliveries/catch-up',
} as const;

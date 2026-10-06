export const SCREENS = {
  WELCOME_SCREEN: 'Welcome',
  LOGIN_SCREEN: 'Login',
  REGISTER_SCREEN: 'Register',
  DASHBOARD_SCREEN: 'Dashboard',
  CHAT_SCREEN: 'Chat',
  USER_PROFILE_SCREEN: 'UserProfile',
  CURRENT_USER_PROFILE_SCREEN: 'CurrentUserProfile',
  EDIT_USER_PROFILE_SCREEN: 'EditUserProfile',
} as const;

export const NAVIGATION_EVENTS = {
  READY: 'ready',
} as const;

export const DEEP_LINKS = {
  PREFIX: 'pulsechat://',
  CONVERSATION_PATH: 'conversation/:conversationId',
} as const;

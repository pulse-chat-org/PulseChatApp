export const FORM_MODE = {
  ON_CHANGE: 'onChange',
} as const;

export const AUTH_FORM = {
  EMAIL: {
    LABEL: 'Email',
    REQUIRED: 'Email is required',
    INVALID: 'Invalid email address',
  },
  FIRST_NAME: {
    LABEL: 'First name',
    REQUIRED: 'First name is required',
  },
  LAST_NAME: {
    LABEL: 'Last name',
    REQUIRED: 'Last name is required',
  },
  USERNAME: {
    LABEL: 'Username',
    REQUIRED: 'Username is required',
    MIN_LENGTH: 3,
    TOO_SHORT: 'Username must be at least 3 characters',
  },
  PASSWORD: {
    LABEL: 'Password',
    REQUIRED: 'Password is required',
    MIN_LENGTH: 6,
    TOO_SHORT: 'Password must be at least 6 characters',
  },
} as const;

export const CHAT_FORM = {
  PLACEHOLDER: 'Type a message',
} as const;

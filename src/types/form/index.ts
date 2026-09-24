export type AuthFormValues = {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
};

export type ChatFormValues = {
  message: string;
};

export type SessionUser = {
  loggedIn: boolean;
};

export type UserProfileFormValues = {
  firstName: string;
  lastName: string;
  phoneNumber: string;
};

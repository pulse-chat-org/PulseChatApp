export type AuthLoginRequest = {
  username: string;
  password: string;
};

export type AuthRegisterRequest = {
  email: string;
  password: string;
  username: string;
  firstName: string;
  lastName: string;
};

export type AdminAuthPayload = {
  email?: string;
  password?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  fromClientIdToken?: string;
};

export type AuthRefreshRequest = {
  refreshToken: string;
};

export type MessageCreateRequest = {
  text: string;
};

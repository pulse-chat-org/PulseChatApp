export type AuthTokensResponse = {
  idToken?: string;
  refreshToken?: string;
};

export type AuthRefreshResponse = {
  idToken: string;
  refreshToken: string;
};

export type MessageResponse = {
  id: string | number;
  text: string;
  uid?: string;
  createdAt?: string;
};

export type ContactResponse = {
  id: string;
  contactUserId: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  alias: string | null;
  createdAt: string;
  updatedAt: string;
};

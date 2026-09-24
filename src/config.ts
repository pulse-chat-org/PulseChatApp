import type { AuthLoginRequest, AuthRegisterRequest } from './types/request';
import type { AuthTokensResponse } from './types/response';
import { API_ENDPOINTS } from './constants/apiEndpoints';
import { AUTH_SCHEME } from './constants/auth';
import { ENVIRONMENT_ERRORS } from './constants/environment';
import { CONTENT_TYPES, HTTP_HEADERS, HTTP_METHODS } from './constants/http';
import Config from 'react-native-config';

const configuredBackendUrl = Config.BACKEND_URL?.trim();

if (!configuredBackendUrl) {
  throw new Error(ENVIRONMENT_ERRORS.BACKEND_URL_REQUIRED);
}

export const BACKEND_URL = configuredBackendUrl;

export async function registerOnBackend(
  email: string,
  password: string,
  username: string,
  firstName: string,
  lastName: string,
): Promise<AuthTokensResponse> {
  const body: AuthRegisterRequest = {
    email,
    password,
    username,
    firstName,
    lastName,
  };

  const res = await fetch(
    `${BACKEND_URL}${API_ENDPOINTS.ADMIN_AUTH_REGISTER}`,
    {
      method: HTTP_METHODS.POST,
      headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
      body: JSON.stringify(body),
    },
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Registration failed: ${res.status} ${text}`);
  }

  return (await res.json()) as AuthTokensResponse;
}

export async function loginOnBackend(
  username: string,
  password: string,
): Promise<AuthTokensResponse> {
  const body: AuthLoginRequest = { username, password };
  const res = await fetch(`${BACKEND_URL}${API_ENDPOINTS.ADMIN_AUTH_LOGIN}`, {
    method: HTTP_METHODS.POST,
    headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Login failed: ${res.status} ${text}`);
  }

  return (await res.json()) as AuthTokensResponse;
}

let ID_TOKEN: string | undefined;

export function storeIdToken(token?: string) {
  ID_TOKEN = token;
}

export function authFetch(
  input: RequestInfo,
  init?: RequestInit,
): Promise<Response> {
  const token = ID_TOKEN;
  const headers = new Headers(init?.headers || {});
  if (token) {
    headers.set(
      HTTP_HEADERS.AUTHORIZATION,
      `${AUTH_SCHEME.BEARER_PREFIX}${token}`,
    );
  }
  return fetch(input, { ...init, headers });
}

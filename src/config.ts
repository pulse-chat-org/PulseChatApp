import type { AdminAuthPayload, AuthLoginRequest, AuthRegisterRequest } from './types/request';
import type { AuthTokensResponse } from './types/response';
import { Platform } from 'react-native';
import { API_ENDPOINTS } from './constants/apiEndpoints';
import { AUTH_SCHEME } from './constants/auth';
import { LOCAL_BACKEND_URLS } from './constants/environment';
import { CONTENT_TYPES, HTTP_HEADERS } from './constants/http';

// Simple config fallback for backend URL.
// Prefer setting BACKEND_URL in your environment or use this default for local dev.
// Prefer `process.env.BACKEND_URL` at build time. Fallback to localhost for dev.
declare const process: { env?: Record<string, string | undefined> } | undefined;

export const BACKEND_URL: string =
  typeof process !== 'undefined' && process.env?.BACKEND_URL
    ? process.env.BACKEND_URL
    : Platform.OS === 'android'
      ? LOCAL_BACKEND_URLS.ANDROID_EMULATOR
      : LOCAL_BACKEND_URLS.HOST;

export async function createOrFetchUserOnBackend(
  idToken: string,
  email?: string,
  password?: string,
  username?: string,
): Promise<AuthTokensResponse> {
  const body: AdminAuthPayload = {};
  if (email) body.email = email;
  if (password) body.password = password;
  if (username) body.username = username;
  if (!body.email || !body.password) {
    body.fromClientIdToken = idToken;
  }

  const res = await fetch(`${BACKEND_URL}${API_ENDPOINTS.ADMIN_AUTH_REGISTER}`, {
    method: 'POST',
    headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    console.log(`Backend ${API_ENDPOINTS.ADMIN_AUTH_REGISTER} error:`, res.status, text);
    throw new Error(`Backend registration error: ${res.status} ${text}`);
  }

  return (await res.json()) as AuthTokensResponse;
}

export async function registerOnBackend(
  email: string,
  password: string,
  username: string,
  firstName: string,
  lastName: string,
): Promise<AuthTokensResponse> {
  const body: AuthRegisterRequest = { email, password, username, firstName, lastName };

  const res = await fetch(`${BACKEND_URL}${API_ENDPOINTS.ADMIN_AUTH_REGISTER}`, {
    method: 'POST',
    headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
    body: JSON.stringify(body),
  });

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
    method: 'POST',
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

export function getIdToken(): string | undefined {
  return ID_TOKEN;
}

export function authFetch(input: RequestInfo, init?: RequestInit): Promise<Response> {
  const token = ID_TOKEN;
  const headers = new Headers(init?.headers || {});
  if (token) {
    headers.set(HTTP_HEADERS.AUTHORIZATION, `${AUTH_SCHEME.BEARER_PREFIX}${token}`);
  }
  return fetch(input, { ...init, headers });
}

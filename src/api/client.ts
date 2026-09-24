import { authFetch, storeIdToken } from '../config';
import { readTokens } from '../security';
import { notifySessionExpired } from '../services/sessionExpiry';
import { API_ERRORS } from '../constants/apiErrors';
import { HTTP_STATUS } from '../constants/http';

export async function authenticatedFetch(
  input: RequestInfo,
  init?: RequestInit,
): Promise<Response> {
  const tokens = await readTokens();
  if (!tokens?.idToken) {
    throw new Error(API_ERRORS.AUTH_TOKEN_MISSING);
  }

  storeIdToken(tokens.idToken);
  const response = await authFetch(input, init);

  if (response.status === HTTP_STATUS.UNAUTHORIZED) {
    notifySessionExpired();
  }

  return response;
}

export async function parseJsonResponse<T>(
  response: Response,
  errorMessage: string,
): Promise<T> {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${errorMessage}: ${response.status} ${body}`);
  }

  return (await response.json()) as T;
}

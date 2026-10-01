import { authFetch, BACKEND_URL, storeIdToken } from '../config';
import { readTokens, saveTokens } from '../security';
import { notifySessionExpired } from '../services/sessionExpiry';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import {
  CONTENT_TYPES,
  HTTP_HEADERS,
  HTTP_METHODS,
  HTTP_STATUS,
} from '../constants/http';
import type { AuthRefreshResponse } from '../types/response';
import { SessionExpiredError } from './errors';

let refreshTokensPromise: Promise<string | null> | null = null;

function expireSession(): never {
  notifySessionExpired();
  throw new SessionExpiredError();
}

function refreshStoredTokens(): Promise<string | null> {
  if (refreshTokensPromise) {
    return refreshTokensPromise;
  }

  const refreshRequest = (async () => {
    const tokens = await readTokens();

    if (!tokens?.refreshToken) {
      return null;
    }

    const response = await fetch(
      `${BACKEND_URL}${API_ENDPOINTS.ADMIN_AUTH_REFRESH}`,
      {
        method: HTTP_METHODS.POST,
        headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      },
    );

    if (!response.ok) {
      return null;
    }

    const refreshedTokens = (await response.json()) as AuthRefreshResponse;

    if (!refreshedTokens.idToken) {
      return null;
    }

    await saveTokens(
      refreshedTokens.idToken,
      refreshedTokens.refreshToken ?? tokens.refreshToken,
    );

    return refreshedTokens.idToken;
  })()
    .catch(() => null)
    .finally(() => {
      if (refreshTokensPromise === refreshRequest) {
        refreshTokensPromise = null;
      }
    });

  refreshTokensPromise = refreshRequest;

  return refreshRequest;
}

export async function authenticatedFetch(
  input: RequestInfo,
  init?: RequestInit,
): Promise<Response> {
  const tokens = await readTokens();
  let idToken = tokens?.idToken;

  if (!idToken) {
    idToken = (await refreshStoredTokens()) ?? expireSession();
  }

  storeIdToken(idToken);
  const response = await authFetch(input, init);

  if (response.status !== HTTP_STATUS.UNAUTHORIZED) {
    return response;
  }

  const refreshedIdToken = await refreshStoredTokens();

  if (!refreshedIdToken) {
    expireSession();
  }

  storeIdToken(refreshedIdToken);
  const retriedResponse = await authFetch(input, init);

  if (retriedResponse.status === HTTP_STATUS.UNAUTHORIZED) {
    expireSession();
  }

  return retriedResponse;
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

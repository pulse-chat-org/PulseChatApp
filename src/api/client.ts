import { authFetch, BACKEND_URL, storeIdToken } from '../config';
import { getTokenSessionVersion, readTokens, saveTokens } from '../security';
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
import {
  AUTH_REFRESH_ERROR,
  AUTH_REFRESH_REJECTED_STATUS,
} from '../constants/auth';

let refreshTokensPromise: Promise<string | null> | null = null;
let refreshSessionVersion: number | undefined;

function expireSession(): never {
  notifySessionExpired();
  throw new SessionExpiredError();
}

function refreshStoredTokens(): Promise<string | null> {
  const expectedVersion = getTokenSessionVersion();
  if (refreshTokensPromise && refreshSessionVersion === expectedVersion) {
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
      if (
        AUTH_REFRESH_REJECTED_STATUS.some(status => status === response.status)
      )
        return null;
      throw new Error(AUTH_REFRESH_ERROR);
    }

    const refreshedTokens = (await response.json()) as AuthRefreshResponse;

    if (!refreshedTokens.idToken) {
      throw new Error(AUTH_REFRESH_ERROR);
    }

    const saved = await saveTokens(
      refreshedTokens.idToken,
      refreshedTokens.refreshToken ?? tokens.refreshToken,
      expectedVersion,
    );

    return saved ? refreshedTokens.idToken : null;
  })().finally(() => {
    if (refreshTokensPromise === refreshRequest) {
      refreshTokensPromise = null;
    }
  });

  refreshTokensPromise = refreshRequest;
  refreshSessionVersion = expectedVersion;

  return refreshRequest;
}

export async function authenticatedFetch(
  input: RequestInfo,
  init?: RequestInit,
): Promise<Response> {
  const expectedVersion = getTokenSessionVersion();
  const assertCurrentSession = () => {
    if (expectedVersion !== getTokenSessionVersion())
      throw new SessionExpiredError();
  };
  const tokens = await readTokens();
  assertCurrentSession();
  let idToken = tokens?.idToken;

  if (!idToken) {
    const refreshed = await refreshStoredTokens();
    assertCurrentSession();
    idToken = refreshed ?? expireSession();
  }

  storeIdToken(idToken);
  const response = await authFetch(input, init);
  assertCurrentSession();

  if (response.status !== HTTP_STATUS.UNAUTHORIZED) {
    return response;
  }

  const refreshedIdToken = await refreshStoredTokens();
  assertCurrentSession();

  if (!refreshedIdToken) {
    expireSession();
  }

  storeIdToken(refreshedIdToken);
  const retriedResponse = await authFetch(input, init);
  assertCurrentSession();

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

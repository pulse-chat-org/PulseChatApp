import * as Keychain from 'react-native-keychain';
import { storeIdToken } from './config';
import { BACKEND_URL } from './config';
import { API_ENDPOINTS } from './constants/apiEndpoints';
import { AUTH_SCHEME, AUTH_STORAGE } from './constants/auth';
import { CONTENT_TYPES, HTTP_HEADERS, HTTP_METHODS } from './constants/http';
import {
  clearStoredDeviceId,
  getStoredDeviceId,
} from './services/deviceStorage';
import { unregisterDevice } from './api/devices';

type AuthTokens = {
  idToken?: string;
  refreshToken?: string;
};

const EXPIRED_SESSION_SERVICE = `${AUTH_STORAGE.SERVICE}-${AUTH_STORAGE.EXPIRED_SERVICE_SUFFIX}`;

async function clearExpiredSessionMarker(): Promise<void> {
  await Keychain.resetGenericPassword({ service: EXPIRED_SESSION_SERVICE });
}

async function markSessionExpired(): Promise<void> {
  await Keychain.setGenericPassword(
    AUTH_STORAGE.EXPIRED_USERNAME,
    AUTH_STORAGE.EXPIRED_VALUE,
    {
      service: EXPIRED_SESSION_SERVICE,
    },
  );
}

export async function hasExpiredSessionMarker(): Promise<boolean> {
  return Boolean(
    await Keychain.getGenericPassword({ service: EXPIRED_SESSION_SERVICE }),
  );
}

export async function saveTokens(idToken?: string, refreshToken?: string) {
  const payload = JSON.stringify({ idToken, refreshToken });
  await Keychain.setGenericPassword(AUTH_STORAGE.USERNAME, payload, {
    service: AUTH_STORAGE.SERVICE,
  });
  await clearExpiredSessionMarker();
  if (idToken) storeIdToken(idToken);
}

export async function readTokens(): Promise<AuthTokens | null> {
  try {
    const creds = await Keychain.getGenericPassword({
      service: AUTH_STORAGE.SERVICE,
    });
    if (!creds) return null;
    return JSON.parse(creds.password || '{}') as AuthTokens;
  } catch {
    return null;
  }
}

export async function clearTokens() {
  try {
    await Keychain.resetGenericPassword({ service: AUTH_STORAGE.SERVICE });
  } finally {
    storeIdToken();
  }
}

export async function clearExpiredSession(): Promise<void> {
  await Promise.allSettled([
    clearStoredDeviceId(),
    clearTokens(),
    markSessionExpired(),
  ]);
}

export async function restoreSession(): Promise<AuthTokens | null> {
  const tokens = await readTokens();
  if (!tokens) return null;

  if (tokens.idToken) {
    storeIdToken(tokens.idToken);
    return tokens;
  }

  if (tokens.refreshToken) {
    try {
      const res = await fetch(
        `${BACKEND_URL}${API_ENDPOINTS.ADMIN_AUTH_REFRESH}`,
        {
          method: HTTP_METHODS.POST,
          headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
          body: JSON.stringify({ refreshToken: tokens.refreshToken }),
        },
      );
      if (!res.ok) {
        await clearTokens();
        return null;
      }
      const body = (await res.json()) as AuthTokens;
      const newIdToken = body.idToken;
      const newRefresh = body.refreshToken;
      if (!newIdToken) {
        await clearTokens();
        return null;
      }
      await saveTokens(newIdToken, newRefresh);
      storeIdToken(newIdToken);
      return { idToken: newIdToken, refreshToken: newRefresh };
    } catch {
      await clearTokens();
      return null;
    }
  }

  return null;
}

const clearDeviceId = async () => {
  const deviceId = await getStoredDeviceId();

  if (deviceId) {
    try {
      await unregisterDevice(deviceId);
    } catch (error) {
      console.warn('Unable to unregister device', error);
    } finally {
      await clearStoredDeviceId();
    }
  }
};

const clearAllLoginInfo = async () => {
  await clearDeviceId();
  await clearTokens();
};

export async function logout(): Promise<boolean> {
  const tokens = await readTokens();
  const headers: Record<string, string> = {
    [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON,
  };
  try {
    await clearExpiredSessionMarker();
    await clearDeviceId();

    let res: Response | null = null;
    if (tokens?.idToken) {
      headers[
        HTTP_HEADERS.AUTHORIZATION
      ] = `${AUTH_SCHEME.BEARER_PREFIX}${tokens.idToken}`;
      res = await fetch(`${BACKEND_URL}${API_ENDPOINTS.ADMIN_AUTH_LOGOUT}`, {
        method: HTTP_METHODS.POST,
        headers,
      });
    } else if (tokens?.refreshToken) {
      res = await fetch(`${BACKEND_URL}${API_ENDPOINTS.ADMIN_AUTH_LOGOUT}`, {
        method: HTTP_METHODS.POST,
        headers,
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      });
    } else {
      await clearTokens();
      return true;
    }

    await clearTokens();
    return res != null ? res.ok : false;
  } catch {
    await clearAllLoginInfo();
    return false;
  }
}

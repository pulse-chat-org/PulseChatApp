import * as Keychain from 'react-native-keychain';
import { storeIdToken } from './config';
import { BACKEND_URL } from './config';
import { API_ENDPOINTS } from './constants/apiEndpoints';
import {
  AUTH_REFRESH_REJECTED_STATUS,
  AUTH_SCHEME,
  AUTH_STORAGE,
  JWT_CONFIG,
} from './constants/auth';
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

let cachedTokens: AuthTokens | null | undefined;
let loadingTokens: Promise<AuthTokens | null> | null = null;
let storageRevision = 0;
let sessionVersion = 0;
let storageOperation: Promise<void> = Promise.resolve();

export function getTokenSessionVersion(): number {
  return sessionVersion;
}

function serializeTokenStorage<T>(operation: () => Promise<T>): Promise<T> {
  const result = storageOperation.then(operation);
  storageOperation = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

type FirebaseIdTokenPayload = {
  exp?: number;
};

type Base64Decoder = {
  atob(value: string): string;
};

const EXPIRED_SESSION_SERVICE = `${AUTH_STORAGE.SERVICE}-${AUTH_STORAGE.EXPIRED_SERVICE_SUFFIX}`;

function isIdTokenExpired(idToken: string): boolean {
  try {
    const payloadSegment = idToken.split(JWT_CONFIG.SEGMENT_SEPARATOR)[
      JWT_CONFIG.PAYLOAD_INDEX
    ];
    if (!payloadSegment) return true;

    const base64Payload = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
    const paddedPayload = base64Payload.padEnd(
      Math.ceil(base64Payload.length / JWT_CONFIG.BASE64_BLOCK_SIZE) *
        JWT_CONFIG.BASE64_BLOCK_SIZE,
      JWT_CONFIG.BASE64_PADDING,
    );
    const payload = JSON.parse(
      (globalThis as unknown as Base64Decoder).atob(paddedPayload),
    ) as FirebaseIdTokenPayload;

    return (
      typeof payload.exp !== 'number' ||
      payload.exp * JWT_CONFIG.MILLISECONDS_PER_SECOND <= Date.now()
    );
  } catch {
    return true;
  }
}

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

export async function saveTokens(
  idToken?: string,
  refreshToken?: string,
  expectedSessionVersion?: number,
): Promise<boolean> {
  if (
    expectedSessionVersion !== undefined &&
    expectedSessionVersion !== sessionVersion
  )
    return false;
  if (expectedSessionVersion === undefined) sessionVersion += 1;
  const revision = ++storageRevision;
  const payload = JSON.stringify({ idToken, refreshToken });
  await serializeTokenStorage(async () => {
    await Keychain.setGenericPassword(AUTH_STORAGE.USERNAME, payload, {
      service: AUTH_STORAGE.SERVICE,
    });
    await clearExpiredSessionMarker();
  });
  if (revision !== storageRevision) return false;
  cachedTokens = { idToken, refreshToken };
  storeIdToken(idToken);
  return true;
}

export function readTokens(): Promise<AuthTokens | null> {
  if (cachedTokens !== undefined) return Promise.resolve(cachedTokens);
  if (loadingTokens) return loadingTokens;
  const revision = storageRevision;
  let readSucceeded = false;
  const loading = serializeTokenStorage(async () => {
    try {
      const creds = await Keychain.getGenericPassword({
        service: AUTH_STORAGE.SERVICE,
      });
      const tokens = creds
        ? (JSON.parse(creds.password || '{}') as AuthTokens)
        : null;
      readSucceeded = true;
      return tokens;
    } catch {
      return null;
    }
  })
    .then(tokens => {
      if (revision === storageRevision) {
        if (readSucceeded) cachedTokens = tokens;
        return tokens;
      }
      if (loadingTokens === loading) loadingTokens = null;
      return storageOperation.then(() => readTokens());
    })
    .finally(() => {
      if (loadingTokens === loading) loadingTokens = null;
    });
  loadingTokens = loading;
  return loading;
}

export async function clearTokens() {
  sessionVersion += 1;
  storageRevision += 1;
  cachedTokens = null;
  loadingTokens = null;
  storeIdToken();
  try {
    await serializeTokenStorage(() =>
      Keychain.resetGenericPassword({ service: AUTH_STORAGE.SERVICE }),
    );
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
  const expectedVersion = sessionVersion;
  const tokens = await readTokens();
  if (!tokens) return null;

  if (tokens.idToken && !isIdTokenExpired(tokens.idToken)) {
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
        if (expectedVersion !== sessionVersion) return null;
        if (!AUTH_REFRESH_REJECTED_STATUS.some(status => status === res.status))
          return tokens;
        await clearTokens();
        return null;
      }
      const body = (await res.json()) as AuthTokens;
      const newIdToken = body.idToken;
      const newRefresh = body.refreshToken ?? tokens.refreshToken;
      if (!newIdToken) {
        if (expectedVersion !== sessionVersion) return null;
        return tokens;
      }
      if (!(await saveTokens(newIdToken, newRefresh, expectedVersion)))
        return null;
      return { idToken: newIdToken, refreshToken: newRefresh };
    } catch {
      if (expectedVersion !== sessionVersion) return null;
      return tokens;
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

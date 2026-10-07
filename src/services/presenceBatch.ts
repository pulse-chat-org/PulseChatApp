import chunk from 'lodash/chunk';
import { getUserPresence } from '../api/users';
import { PRESENCE_CONFIG } from '../constants/presence';
import { getTokenSessionVersion } from '../security';
import { SessionExpiredError } from '../api/errors';
import type { UserPresenceResponse } from '../types/response';

type PendingPresence = {
  userId: string;
  version: number;
  resolve: (value: UserPresenceResponse | null) => void;
  reject: (error: unknown) => void;
};
let pending: PendingPresence[] = [];
let scheduled = false;

async function flushPresence(): Promise<void> {
  const requests = pending;
  pending = [];
  scheduled = false;
  const version = getTokenSessionVersion();
  const valid = requests.filter(request => {
    if (request.version === version) return true;
    request.reject(new SessionExpiredError());
    return false;
  });
  await Promise.all(
    chunk(
      [...new Set(valid.map(request => request.userId))],
      PRESENCE_CONFIG.MAX_QUERY_USER_COUNT,
    ).map(async ids => {
      const subscribers = valid.filter(request => ids.includes(request.userId));
      try {
        const values = await getUserPresence(ids);
        if (version !== getTokenSessionVersion())
          throw new SessionExpiredError();
        const byUser = new Map(values.map(value => [value.userId, value]));
        subscribers.forEach(request =>
          request.resolve(byUser.get(request.userId) ?? null),
        );
      } catch (error) {
        subscribers.forEach(request => request.reject(error));
      }
    }),
  );
}

export function getBatchedUserPresence(
  userId: string,
): Promise<UserPresenceResponse | null> {
  return new Promise((resolve, reject) => {
    pending.push({
      userId,
      resolve,
      reject,
      version: getTokenSessionVersion(),
    });
    if (!scheduled) {
      scheduled = true;
      setTimeout(flushPresence, PRESENCE_CONFIG.BATCH_DELAY_MS);
    }
  });
}

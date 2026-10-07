import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { getBatchedUserPresence } from '../../services/presenceBatch';
import { queryKeys } from '../../constants/queryKeys';
import { PRESENCE_CONFIG } from '../../constants/presence';
import { useScreenActive } from '../useScreenActive';
import type { UserPresenceResponse } from '../../types/response';
import { useDebouncedValue } from '../useDebouncedValue';

function combinePresence(queries: { data?: UserPresenceResponse | null }[]) {
  return new Map(
    queries
      .flatMap(query => (query.data ? [query.data] : []))
      .map(value => [value.userId, value]),
  );
}

export function usePresenceQuery(userIds: string[]) {
  const active = useScreenActive();
  const users = useMemo(() => [...new Set(userIds)].sort(), [userIds]);
  const settledUsers = useDebouncedValue(
    users,
    PRESENCE_CONFIG.VISIBLE_USERS_SETTLE_MS,
  );
  return useQueries({
    queries: settledUsers.map(userId => ({
      queryKey: queryKeys.presenceByUser(userId),
      queryFn: () => getBatchedUserPresence(userId),
      enabled: active,
      staleTime: PRESENCE_CONFIG.REFRESH_INTERVAL_MS,
      refetchInterval: PRESENCE_CONFIG.REFRESH_INTERVAL_MS,
      refetchOnMount: true,
    })),
    combine: combinePresence,
  });
}

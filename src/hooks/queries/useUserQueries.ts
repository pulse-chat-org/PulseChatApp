import { useQuery } from '@tanstack/react-query';
import { getCurrentUserProfile, getPublicUserProfile } from '../../api/users';
import { queryKeys } from '../../constants/queryKeys';
import { useScreenActive } from '../useScreenActive';
import { USER_QUERY_FALLBACK } from '../../constants/users';
import { useMemo } from 'react';
import { usePresenceQuery } from './usePresenceQuery';
import { useAppActive } from '../useAppActive';

export function useCurrentUserProfileQuery(enabled: boolean) {
  const active = useAppActive();
  return useQuery({
    queryKey: queryKeys.currentUserProfile,
    queryFn: ({ signal }) => getCurrentUserProfile(signal),
    enabled: enabled && active,
  });
}

export function useUserProfileQuery(userId?: string) {
  const active = useScreenActive();
  const ids = useMemo(() => (userId ? [userId] : []), [userId]);
  const presence = usePresenceQuery(ids).get(
    userId ?? USER_QUERY_FALLBACK.UNKNOWN_USER,
  );
  const query = useQuery({
    queryKey: queryKeys.userProfile(userId ?? USER_QUERY_FALLBACK.UNKNOWN_USER),
    queryFn: ({ signal }) => getPublicUserProfile(userId!, signal),
    enabled: active && Boolean(userId),
    refetchOnMount: true,
  });
  return {
    ...query,
    data:
      query.data && presence
        ? {
            ...query.data,
            online: presence.online,
            lastSeenAt: presence.lastSeenAt,
          }
        : query.data,
  };
}

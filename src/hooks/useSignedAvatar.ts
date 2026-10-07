import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCurrentUserProfile, getPublicUserProfile } from '../api/users';
import { AVATAR_SIGNING } from '../constants/avatar';
import { queryKeys } from '../constants/queryKeys';
import { REACT_QUERY_CONFIG } from '../constants/reactQuery';
import { getAvatarExpiry } from '../utils/avatarUrl';
import { useScreenActive } from './useScreenActive';

export function useSignedAvatar(
  url: string | null | undefined,
  userId: string | undefined,
  currentUser: boolean,
) {
  const active = useScreenActive();
  const [refreshUrl, setRefreshUrl] = useState<string | null>(null);
  const canRefresh = Boolean(url && (userId || currentUser));
  const query = useQuery({
    queryKey: queryKeys.signedAvatar(userId, url),
    queryFn: async ({ signal }) => {
      const profile = currentUser
        ? await getCurrentUserProfile(signal)
        : await getPublicUserProfile(userId!, signal);
      return profile.avatarUrl;
    },
    enabled: active && canRefresh && refreshUrl === url,
    retry: REACT_QUERY_CONFIG.RETRY_COUNT,
    staleTime: cached => {
      const expiry = getAvatarExpiry(cached.state.data);
      return expiry === null
        ? AVATAR_SIGNING.RETRY_COOLDOWN_MS
        : Math.max(
            0,
            expiry -
              cached.state.dataUpdatedAt -
              AVATAR_SIGNING.REFRESH_EARLY_MS,
          );
    },
    refetchInterval: cached => {
      const expiry = getAvatarExpiry(cached.state.data);
      if (expiry === null) return false;
      const delay = expiry - Date.now() - AVATAR_SIGNING.REFRESH_EARLY_MS;
      return delay > 0 ? delay : AVATAR_SIGNING.RETRY_COOLDOWN_MS;
    },
    refetchIntervalInBackground: false,
  });
  const resolvedUrl = query.data !== undefined ? query.data : url;

  useEffect(() => {
    if (!active || !canRefresh || !url) return;
    const expiry = getAvatarExpiry(resolvedUrl);
    if (expiry === null) return;
    const delay = expiry - Date.now() - AVATAR_SIGNING.REFRESH_EARLY_MS;
    if (delay <= 0) {
      setRefreshUrl(url);
      return;
    }
    const timer = setTimeout(
      () => setRefreshUrl(url),
      Math.min(delay, AVATAR_SIGNING.MAX_TIMER_MS),
    );
    return () => clearTimeout(timer);
  }, [active, canRefresh, resolvedUrl, url]);

  const refreshOnError = useCallback(() => {
    if (!active || !canRefresh || !url) return;
    setRefreshUrl(url);
    // The shared query bounds retries across every mounted copy of this avatar.
    const lastAttempt = Math.max(query.dataUpdatedAt, query.errorUpdatedAt);
    if (
      refreshUrl === url &&
      !query.isFetching &&
      Date.now() - lastAttempt >= AVATAR_SIGNING.RETRY_COOLDOWN_MS
    ) {
      query.refetch();
    }
  }, [active, canRefresh, url, refreshUrl, query]);

  return { url: resolvedUrl, refreshOnError };
}

import { useCallback, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { REACT_QUERY_CONFIG } from '../../constants/reactQuery';
import {
  useQueryClient,
  type InfiniteData,
  type QueryKey,
} from '@tanstack/react-query';

export function useReleaseHistoryOnBlur(
  queryKey: QueryKey,
  enabled = true,
): void {
  const queryClient = useQueryClient();
  const release = useCallback(() => {
    // Wait for observers to apply focus changes or unmount before releasing data.
    Promise.resolve().then(async () => {
      const query = queryClient.getQueryCache().find({ queryKey, exact: true });
      if (!query || query.isActive()) return;
      await queryClient.cancelQueries({ queryKey, exact: true });
      if (query.isActive()) return;
      queryClient.setQueryData<InfiniteData<unknown>>(queryKey, current =>
        current && current.pages.length > 0
          ? {
              ...current,
              pages: current.pages.slice(0, 1),
              pageParams: [
                'initialPageParam' in query.options
                  ? query.options.initialPageParam
                  : current.pageParams[0],
              ],
            }
          : current,
      );
      await queryClient.invalidateQueries({
        queryKey,
        exact: true,
        refetchType: REACT_QUERY_CONFIG.MARK_STALE_REFETCH_TYPE,
      });
    });
  }, [queryClient, queryKey]);
  useFocusEffect(useCallback(() => release, [release]));
  useEffect(() => {
    if (!enabled) release();
  }, [enabled, release]);
}

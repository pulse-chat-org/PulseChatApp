import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { getMessages } from '../../api/messages';
import {
  MESSAGE_HISTORY,
  MESSAGE_QUERY_FALLBACK,
} from '../../constants/messages';
import { queryKeys } from '../../constants/queryKeys';
import { useScreenActive } from '../useScreenActive';
import { useCallback, useMemo } from 'react';
import type { MessageHistoryData } from '../../services/messageHistoryCache';
import { useReleaseHistoryOnBlur } from './useReleaseHistoryOnBlur';

export function useMessagesQuery(conversationId?: string) {
  const active = useScreenActive();
  const queryKey = useMemo(
    () =>
      queryKeys.messages(
        conversationId ?? MESSAGE_QUERY_FALLBACK.PENDING_CONVERSATION,
      ),
    [conversationId],
  );
  useReleaseHistoryOnBlur(queryKey);
  const queryClient = useQueryClient();
  const jumpToLatest = useCallback(
    () => queryClient.resetQueries({ queryKey, exact: true }),
    [queryClient, queryKey],
  );
  const setAtLatest = useCallback(
    (atLatest: boolean) => {
      queryClient.setQueryData<MessageHistoryData>(queryKey, current =>
        current && current.atLatest !== atLatest
          ? { ...current, atLatest }
          : current,
      );
    },
    [queryClient, queryKey],
  );
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      getMessages({
        conversationId: conversationId!,
        cursor: pageParam.cursor ?? undefined,
        newer: pageParam.newer,
        signal,
      }),
    initialPageParam: {} as { cursor?: string | null; newer?: boolean },
    getNextPageParam: page =>
      page.nextCursor ? { cursor: page.nextCursor } : undefined,
    getPreviousPageParam: page =>
      page.previousCursor
        ? { cursor: page.previousCursor, newer: true }
        : undefined,
    maxPages: MESSAGE_HISTORY.MAX_PAGES,
    enabled: active && Boolean(conversationId),
    refetchOnMount: true,
  });
  return {
    ...query,
    jumpToLatest,
    setAtLatest,
    atLatest:
      (query.data as MessageHistoryData | undefined)?.atLatest !== false,
  };
}

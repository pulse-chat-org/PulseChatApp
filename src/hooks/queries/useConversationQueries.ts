import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  getConversationById,
  getConversations,
  getOrCreateDirectConversation,
  searchConversations,
} from '../../api/conversations';
import { MESSAGE_QUERY_FALLBACK } from '../../constants/messages';
import { queryKeys } from '../../constants/queryKeys';
import type { ConversationResponse } from '../../types/response';
import { SEARCH_CONFIG } from '../../constants/search';
import { useScreenActive } from '../useScreenActive';
import { useMemo } from 'react';
import { useReleaseHistoryOnBlur } from './useReleaseHistoryOnBlur';
import { QUERY_REFRESH_POLICY } from '../../constants/reactQuery';
import { LIST_PAGINATION } from '../../constants/pagination';
import type { ListPageParam } from '../../types/request/pagination';

export function useConversationsQuery(enabled: boolean) {
  const active = useScreenActive();
  useReleaseHistoryOnBlur(queryKeys.conversations, enabled);
  return useInfiniteQuery({
    queryKey: queryKeys.conversations,
    queryFn: ({ pageParam, signal }) =>
      getConversations(pageParam.cursor, signal, pageParam.newer),
    initialPageParam: {} as ListPageParam,
    getNextPageParam: lastPage =>
      lastPage.nextCursor ? { cursor: lastPage.nextCursor } : undefined,
    getPreviousPageParam: firstPage =>
      firstPage.previousCursor
        ? { cursor: firstPage.previousCursor, newer: true }
        : undefined,
    maxPages: LIST_PAGINATION.MAX_CACHED_PAGES,
    enabled: enabled && active,
    refetchOnMount: true,
  });
}

export function useConversationSearchQuery(query: string, enabled: boolean) {
  const active = useScreenActive();
  const queryKey = useMemo(() => queryKeys.conversationSearch(query), [query]);
  useReleaseHistoryOnBlur(queryKey, enabled);
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      searchConversations(query, pageParam, signal),
    initialPageParam: SEARCH_CONFIG.INITIAL_PAGE as number,
    getNextPageParam: lastPage => lastPage.nextPage ?? undefined,
    getPreviousPageParam: (_firstPage, _pages, firstPageParam) =>
      firstPageParam > SEARCH_CONFIG.INITIAL_PAGE
        ? firstPageParam - 1
        : undefined,
    maxPages: SEARCH_CONFIG.MAX_CACHED_PAGES,
    enabled: enabled && active && query.length > 0,
    refetchOnMount: true,
  });
}

export function useConversationByIdQuery(conversationId?: string) {
  const active = useScreenActive();
  return useQuery({
    queryKey: queryKeys.conversationById(
      conversationId ?? MESSAGE_QUERY_FALLBACK.UNKNOWN_CONVERSATION,
    ),
    queryFn: ({ signal }) => getConversationById(conversationId!, signal),
    enabled: active && Boolean(conversationId),
    refetchOnMount: true,
  });
}

export function useDirectConversationQuery({
  contactId,
  initialConversation,
}: {
  contactId?: string;
  initialConversation?: ConversationResponse;
}) {
  const active = useScreenActive();
  return useQuery({
    queryKey: queryKeys.conversation(
      contactId ??
        initialConversation?.id ??
        MESSAGE_QUERY_FALLBACK.UNKNOWN_CONVERSATION,
    ),
    queryFn: () => getOrCreateDirectConversation(contactId!),
    enabled: active && !initialConversation && Boolean(contactId),
    refetchOnMount:
      QUERY_REFRESH_POLICY.CONVERSATION_BOOTSTRAP_REFETCH_ON_MOUNT,
    staleTime: QUERY_REFRESH_POLICY.CONVERSATION_BOOTSTRAP_STALE_TIME_MS,
    initialData: initialConversation,
  });
}

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  getContactRecommendations,
  getContactRelationship,
  getContacts,
  searchContacts,
} from '../../api/contacts';
import { queryKeys } from '../../constants/queryKeys';
import { useScreenActive } from '../useScreenActive';
import { useMemo } from 'react';
import { useReleaseHistoryOnBlur } from './useReleaseHistoryOnBlur';
import { SEARCH_CONFIG } from '../../constants/search';
import { QUERY_REFRESH_POLICY } from '../../constants/reactQuery';
import { LIST_PAGINATION } from '../../constants/pagination';
import type { ListPageParam } from '../../types/request/pagination';

export function useContactsQuery(enabled: boolean) {
  const active = useScreenActive();
  useReleaseHistoryOnBlur(queryKeys.contacts, enabled);
  return useInfiniteQuery({
    queryKey: queryKeys.contacts,
    queryFn: ({ pageParam, signal }) =>
      getContacts(pageParam.cursor, signal, pageParam.newer),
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

export function useContactRelationshipQuery(userId: string) {
  const active = useScreenActive();
  return useQuery({
    queryKey: queryKeys.contactRelationship(userId),
    queryFn: ({ signal }) => getContactRelationship(userId, signal),
    enabled: active && Boolean(userId),
    staleTime: QUERY_REFRESH_POLICY.RELATIONSHIP_STALE_TIME_MS,
  });
}

export function useContactSearchQuery(query: string, enabled: boolean) {
  const active = useScreenActive();
  const queryKey = useMemo(() => queryKeys.contactSearch(query), [query]);
  useReleaseHistoryOnBlur(queryKey, enabled);
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      searchContacts(query, pageParam, signal),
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

export function useContactRecommendationsQuery(enabled: boolean) {
  const active = useScreenActive();
  return useQuery({
    queryKey: queryKeys.contactRecommendations,
    queryFn: ({ signal }) => getContactRecommendations(signal),
    enabled: enabled && active,
    refetchOnMount: true,
  });
}

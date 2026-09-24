import { useInfiniteQuery } from '@tanstack/react-query';
import { getMessages } from '../../api/messages';
import { MESSAGE_QUERY_FALLBACK } from '../../constants/messages';
import { queryKeys } from '../../constants/queryKeys';

export function useMessagesQuery(conversationId?: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.messages(
      conversationId ?? MESSAGE_QUERY_FALLBACK.PENDING_CONVERSATION,
    ),
    queryFn: ({ pageParam, signal }) =>
      getMessages({
        conversationId: conversationId!,
        cursor: pageParam,
        signal,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.nextCursor ?? undefined,
    enabled: Boolean(conversationId),
  });
}

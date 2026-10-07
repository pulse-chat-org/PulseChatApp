import type { InfiniteData } from '@tanstack/react-query';
import orderBy from 'lodash/orderBy';
import { LIST_PAGINATION } from '../constants/pagination';
import type { ListPageParam } from '../types/request/pagination';
import type {
  ConversationResponse,
  CursorPageResponse,
} from '../types/response';

export type ConversationListData = InfiniteData<
  CursorPageResponse<ConversationResponse>,
  ListPageParam
>;

export function upsertConversation(
  data: ConversationListData | undefined,
  conversation: ConversationResponse,
): ConversationListData | undefined {
  if (!data?.pages.length) return data;
  const cached = findConversation(data, conversation.id);
  if (
    cached &&
    (cached.updatedAt > conversation.updatedAt ||
      (cached.lastMessageAt ?? '') > (conversation.lastMessageAt ?? '') ||
      (cached.lastMessage?.id === conversation.lastMessage?.id &&
        cached.lastMessage &&
        conversation.lastMessage &&
        cached.lastMessage.version > conversation.lastMessage.version))
  )
    return data;
  if (data.pages[0].hasPrevious) {
    return updateConversation(data, conversation.id, () => conversation);
  }
  const items = orderBy(
    [
      conversation,
      ...data.pages
        .flatMap(page => page.items)
        .filter(item => item.id !== conversation.id),
    ],
    [item => item.lastMessageAt ?? '', item => item.createdAt, item => item.id],
    ['desc', 'desc', 'desc'],
  );
  const capacity =
    Math.min(data.pages.length, LIST_PAGINATION.MAX_CACHED_PAGES) *
    LIST_PAGINATION.PAGE_SIZE;
  const retained = items.slice(0, capacity);
  const pages: CursorPageResponse<ConversationResponse>[] = [];
  for (
    let offset = 0;
    offset < retained.length;
    offset += LIST_PAGINATION.PAGE_SIZE
  ) {
    const pageItems = retained.slice(
      offset,
      offset + LIST_PAGINATION.PAGE_SIZE,
    );
    const hasMore =
      offset + pageItems.length < items.length ||
      Boolean(data.pages[data.pages.length - 1].hasMore);
    pages.push({
      items: pageItems,
      hasMore,
      nextCursor: hasMore ? pageItems[pageItems.length - 1].id : null,
      hasPrevious: offset > 0,
      previousCursor: offset > 0 ? pageItems[0].id : null,
    });
  }
  return {
    ...data,
    pages,
    pageParams: pages.map((_, index) =>
      index === 0 ? {} : { cursor: pages[index - 1].nextCursor ?? undefined },
    ),
  };
}

export function findConversation(
  data: ConversationListData | undefined,
  conversationId: string,
): ConversationResponse | undefined {
  for (const page of data?.pages ?? []) {
    const conversation = page.items.find(item => item.id === conversationId);
    if (conversation) return conversation;
  }
  return undefined;
}

export function updateConversation(
  data: ConversationListData | undefined,
  conversationId: string,
  update: (conversation: ConversationResponse) => ConversationResponse,
): ConversationListData | undefined {
  if (!data) return data;
  let changed = false;
  const pages = data.pages.map(page => {
    let pageChanged = false;
    const items = page.items.map(item => {
      if (item.id !== conversationId) return item;
      const updated = update(item);
      pageChanged ||= updated !== item;
      return updated;
    });
    changed ||= pageChanged;
    return pageChanged ? { ...page, items } : page;
  });
  return changed ? { ...data, pages } : data;
}

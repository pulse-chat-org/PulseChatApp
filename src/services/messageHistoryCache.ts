import type { InfiniteData } from '@tanstack/react-query';
import { MESSAGE_HISTORY, MESSAGE_PAGE_SIZE } from '../constants/messages';
import type { MessagePageResponse, MessageResponse } from '../types/response';

export type MessageHistoryData = InfiniteData<MessagePageResponse> & {
  atLatest?: boolean;
};

export function updateHistoryMessages(
  current: MessageHistoryData,
  update: (message: MessageResponse) => MessageResponse,
): MessageHistoryData {
  let changed = false;
  const pages = current.pages.map(page => {
    let pageChanged = false;
    const items = page.items.map(message => {
      const updated = update(message);
      pageChanged ||= updated !== message;
      return updated;
    });
    changed ||= pageChanged;
    return pageChanged ? { ...page, items } : page;
  });
  return changed ? { ...current, pages } : current;
}

export function prependHistoryMessage(
  current: MessageHistoryData,
  message: MessageResponse,
): MessageHistoryData {
  const first = current.pages[0];
  if (!first) return current;
  if (first.hasNewer || current.atLatest === false) {
    return {
      ...current,
      pages: current.pages.map((page, index) =>
        index === 0
          ? {
              ...page,
              hasNewer: true,
              previousCursor: page.items[0]?.id ?? null,
            }
          : page,
      ),
    };
  }
  const size = Number(MESSAGE_PAGE_SIZE);
  const all = [message, ...current.pages.flatMap(page => page.items)];
  const retained = all.slice(0, size * MESSAGE_HISTORY.MAX_PAGES);
  const pages: MessagePageResponse[] = [];
  for (let offset = 0; offset < retained.length; offset += size) {
    const items = retained.slice(offset, offset + size);
    const hasMore =
      offset + size < all.length ||
      Boolean(current.pages[current.pages.length - 1]?.hasMore);
    pages.push({
      items,
      hasMore,
      nextCursor: hasMore ? items[items.length - 1].id : null,
      hasNewer: offset > 0,
      previousCursor: offset > 0 ? items[0].id : null,
    });
  }
  return {
    ...current,
    pages,
    pageParams: pages.map((page, index) =>
      index === 0 ? {} : { cursor: pages[index - 1].nextCursor },
    ),
  };
}

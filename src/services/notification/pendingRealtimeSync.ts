import uniq from 'lodash/uniq';
import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../constants/queryKeys';
import { REACT_QUERY_CONFIG } from '../../constants/reactQuery';
import {
  APP_ASYNC_STORAGE,
  readAppAsyncStorage,
  removeAppAsyncStorage,
  writeAppAsyncStorage,
} from '../appAsyncStorage';

async function readPendingConversationIds(): Promise<string[]> {
  const pendingConversationIds = await readAppAsyncStorage(
    APP_ASYNC_STORAGE.PENDING_REALTIME_CONVERSATIONS,
  );

  if (pendingConversationIds) return pendingConversationIds;

  await removeAppAsyncStorage(APP_ASYNC_STORAGE.PENDING_REALTIME_CONVERSATIONS);
  return [];
}

export async function queuePendingRealtimeSync(
  conversationId: string,
): Promise<void> {
  const pendingConversationIds = await readPendingConversationIds();
  const updatedConversationIds = uniq([
    ...pendingConversationIds,
    conversationId,
  ]);

  await writeAppAsyncStorage(
    APP_ASYNC_STORAGE.PENDING_REALTIME_CONVERSATIONS,
    updatedConversationIds,
  );
}

export async function synchronizePendingRealtimeQueries(
  queryClient: QueryClient,
): Promise<void> {
  const pendingConversationIds = await readPendingConversationIds();

  if (pendingConversationIds.length === 0) return;

  await Promise.all(
    pendingConversationIds.map(conversationId =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.messages(conversationId),
        exact: true,
        refetchType: REACT_QUERY_CONFIG.MARK_STALE_REFETCH_TYPE,
      }),
    ),
  );

  const latestConversationIds = await readPendingConversationIds();
  const processedConversationIds = new Set(pendingConversationIds);
  const remainingConversationIds = latestConversationIds.filter(
    conversationId => !processedConversationIds.has(conversationId),
  );

  if (remainingConversationIds.length === 0) {
    await removeAppAsyncStorage(
      APP_ASYNC_STORAGE.PENDING_REALTIME_CONVERSATIONS,
    );
    return;
  }

  await writeAppAsyncStorage(
    APP_ASYNC_STORAGE.PENDING_REALTIME_CONVERSATIONS,
    remainingConversationIds,
  );
}

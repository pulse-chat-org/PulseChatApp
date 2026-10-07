import type { QueryClient } from '@tanstack/react-query';
import { getConversationById } from '../api/conversations';
import { SessionExpiredError } from '../api/errors';
import { queryKeys } from '../constants/queryKeys';
import { QUERY_REFRESH_POLICY } from '../constants/reactQuery';
import { getTokenSessionVersion } from '../security';
import {
  upsertConversation,
  type ConversationListData,
} from './conversationQueryCache';

type PendingSync = {
  started: boolean;
  version: number;
  promise: Promise<void>;
  followUp?: Promise<void>;
};
const queues = new WeakMap<QueryClient, Map<string, PendingSync>>();

export function synchronizeConversation(
  queryClient: QueryClient,
  conversationId: string,
): Promise<void> {
  let pending = queues.get(queryClient);
  if (!pending) {
    pending = new Map();
    queues.set(queryClient, pending);
  }
  const existing = pending.get(conversationId);
  const version = getTokenSessionVersion();
  if (existing && existing.version === version) {
    if (!existing.started) return existing.promise;
    existing.followUp ??= existing.promise.then(() =>
      synchronizeConversation(queryClient, conversationId),
    );
    return existing.followUp;
  }
  const state: PendingSync = {
    started: false,
    version,
    promise: Promise.resolve(),
  };
  state.promise = (async () => {
    await new Promise<void>(resolve =>
      setTimeout(resolve, QUERY_REFRESH_POLICY.CONVERSATION_SYNC_DELAY_MS),
    );
    if (version !== getTokenSessionVersion()) throw new SessionExpiredError();
    state.started = true;
    const conversation = await getConversationById(conversationId);
    if (version !== getTokenSessionVersion()) throw new SessionExpiredError();
    queryClient.setQueryData(
      queryKeys.conversationById(conversationId),
      conversation,
    );
    queryClient.setQueryData<ConversationListData>(
      queryKeys.conversations,
      current => upsertConversation(current, conversation),
    );
  })().finally(() => {
    if (pending.get(conversationId) === state) pending.delete(conversationId);
  });
  pending.set(conversationId, state);
  return state.promise;
}

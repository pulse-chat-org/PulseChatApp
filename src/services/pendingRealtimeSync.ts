import AsyncStorage from '@react-native-async-storage/async-storage';
import uniq from 'lodash/uniq';
import type { QueryClient } from '@tanstack/react-query';
import { APP_CACHE_STORAGE } from '../constants/storage';
import { synchronizeMessageQueries } from './messageQuerySync';

async function readPendingConversationIds(): Promise<string[]> {
  const stored = await AsyncStorage.getItem(
    APP_CACHE_STORAGE.PENDING_REALTIME_CONVERSATIONS,
  );

  if (!stored) return [];

  try {
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string')
      : [];
  } catch {
    await AsyncStorage.removeItem(
      APP_CACHE_STORAGE.PENDING_REALTIME_CONVERSATIONS,
    );
    return [];
  }
}

export async function queuePendingRealtimeSync(
  conversationId: string,
): Promise<void> {
  const pendingConversationIds = await readPendingConversationIds();
  const updatedConversationIds = uniq([
    ...pendingConversationIds,
    conversationId,
  ]);

  await AsyncStorage.setItem(
    APP_CACHE_STORAGE.PENDING_REALTIME_CONVERSATIONS,
    JSON.stringify(updatedConversationIds),
  );
}

export async function synchronizePendingRealtimeQueries(
  queryClient: QueryClient,
): Promise<void> {
  const pendingConversationIds = await readPendingConversationIds();

  if (pendingConversationIds.length === 0) return;

  await Promise.all(
    pendingConversationIds.map(conversationId =>
      synchronizeMessageQueries(queryClient, conversationId),
    ),
  );

  const latestConversationIds = await readPendingConversationIds();
  const processedConversationIds = new Set(pendingConversationIds);
  const remainingConversationIds = latestConversationIds.filter(
    conversationId => !processedConversationIds.has(conversationId),
  );

  if (remainingConversationIds.length === 0) {
    await AsyncStorage.removeItem(
      APP_CACHE_STORAGE.PENDING_REALTIME_CONVERSATIONS,
    );
    return;
  }

  await AsyncStorage.setItem(
    APP_CACHE_STORAGE.PENDING_REALTIME_CONVERSATIONS,
    JSON.stringify(remainingConversationIds),
  );
}

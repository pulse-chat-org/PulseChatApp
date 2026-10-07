import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  ActivityIndicator,
  ListRenderItem,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ConversationResponse } from '../types/response';
import { colors } from '../theme';
import { listStyles } from '../constants/styles/listStyles';
import { UI_TEXT } from '../constants/uiText';
import ConversationItem from './ConversationItem';
import ListItemSkeleton from './ListItemSkeleton';
import { SKELETON_CONFIG } from '../constants/skeleton';
import { SEARCH_CONFIG } from '../constants/search';
import { PRESENCE_CONFIG } from '../constants/presence';
import { usePresenceQuery } from '../hooks/queries/usePresenceQuery';

type ConversationListProps = {
  conversations: ConversationResponse[];
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onPress: (conversation: ConversationResponse) => void;
  searching?: boolean;
  fetchingMore?: boolean;
  onEndReached?: () => void;
  onStartReached?: () => void;
};

export default function ConversationList({
  conversations,
  loading,
  refreshing,
  onRefresh,
  onPress,
  searching,
  fetchingMore,
  onEndReached,
  onStartReached,
}: ConversationListProps) {
  const [visibleUserIds, setVisibleUserIds] = useState<string[]>([]);
  const presence = usePresenceQuery(visibleUserIds);
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: PRESENCE_CONFIG.VIEWABLE_PERCENT_THRESHOLD,
  }).current;
  const onViewableItemsChanged = useRef(
    ({
      viewableItems,
    }: {
      viewableItems: { item: ConversationResponse }[];
    }) => {
      setVisibleUserIds(
        viewableItems.flatMap(token =>
          token.item.otherUserId ? [token.item.otherUserId] : [],
        ),
      );
    },
  ).current;
  const renderItem = useCallback<ListRenderItem<ConversationResponse>>(
    ({ item }) => {
      const status = item.otherUserId
        ? presence.get(item.otherUserId)
        : undefined;
      return (
        <ConversationItem
          conversation={
            status
              ? {
                  ...item,
                  otherUserOnline: status.online,
                  otherUserLastSeenAt: status.lastSeenAt,
                }
              : item
          }
          onPress={onPress}
        />
      );
    },
    [onPress, presence],
  );

  if (loading && !refreshing) {
    return (
      <View>
        {Array.from({ length: SKELETON_CONFIG.LIST_ITEM_COUNT }, (_, index) => (
          <ListItemSkeleton key={index} />
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={conversations}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      onEndReached={onEndReached}
      onStartReached={onStartReached}
      onStartReachedThreshold={SEARCH_CONFIG.END_REACHED_THRESHOLD}
      maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
      onEndReachedThreshold={SEARCH_CONFIG.END_REACHED_THRESHOLD}
      contentContainerStyle={[
        listStyles.content,
        conversations.length === 0 && listStyles.grow,
      ]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      ListEmptyComponent={
        <View style={listStyles.centeredState}>
          <Text style={styles.emptyTitle}>
            {searching
              ? UI_TEXT.NO_SEARCH_RESULTS
              : UI_TEXT.NO_CONVERSATIONS_YET}
          </Text>
          {!searching && (
            <Text style={styles.emptyText}>
              {UI_TEXT.OPEN_CONTACTS_TO_START_CHAT}
            </Text>
          )}
        </View>
      }
      ListFooterComponent={
        fetchingMore ? (
          <ActivityIndicator color={colors.primary} style={styles.footer} />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  emptyTitle: { fontSize: 18, fontWeight: '600', color: colors.textMuted },
  emptyText: { marginTop: 8, fontSize: 14, color: colors.textSubtle },
  footer: { paddingVertical: 16 },
});

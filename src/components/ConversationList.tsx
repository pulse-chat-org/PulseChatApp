import React, { useCallback } from 'react';
import {
  FlatList,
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

type ConversationListProps = {
  conversations: ConversationResponse[];
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onPress: (conversation: ConversationResponse) => void;
};

export default function ConversationList({
  conversations,
  loading,
  refreshing,
  onRefresh,
  onPress,
}: ConversationListProps) {
  const renderItem = useCallback<ListRenderItem<ConversationResponse>>(
    ({ item }) => <ConversationItem conversation={item} onPress={onPress} />,
    [onPress],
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
      renderItem={renderItem}
      keyExtractor={item => item.id}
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
          <Text style={styles.emptyTitle}>{UI_TEXT.NO_CONVERSATIONS_YET}</Text>
          <Text style={styles.emptyText}>
            {UI_TEXT.OPEN_CONTACTS_TO_START_CHAT}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  emptyTitle: { fontSize: 18, fontWeight: '600', color: colors.textMuted },
  emptyText: { marginTop: 8, fontSize: 14, color: colors.textSubtle },
});

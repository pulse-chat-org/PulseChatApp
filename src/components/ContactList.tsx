import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  SectionList,
  View,
  StyleSheet,
  Text,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import ContactItem from './ContactItem';
import type { ContactResponse } from '../types/response';
import type { ContactRecommendationResponse } from '../types/response';
import { colors } from '../theme';
import { listStyles } from '../constants/styles/listStyles';
import { UI_TEXT } from '../constants/uiText';
import ListItemSkeleton from './ListItemSkeleton';
import RecommendedFriendItem from './RecommendedFriendItem';
import { SKELETON_CONFIG } from '../constants/skeleton';
import { SEARCH_CONFIG } from '../constants/search';
import { PRESENCE_CONFIG } from '../constants/presence';
import { usePresenceQuery } from '../hooks/queries/usePresenceQuery';

type ContactListProps = {
  contacts: ContactResponse[];
  loading?: boolean;
  onUserPress: (userId: string) => void;
  onMessagePress: (contact: ContactResponse) => void;
  onFriendPress: (contact: ContactResponse) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  recommendations: ContactRecommendationResponse[];
  recommendationsLoading?: boolean;
  addingUserId?: string;
  onAddFriend: (userId: string) => void;
  searching?: boolean;
  fetchingMore?: boolean;
  onEndReached?: () => void;
  onStartReached?: () => void;
};

type ContactRow = ContactResponse | ContactRecommendationResponse;

export default function ContactList({
  contacts,
  loading,
  onUserPress,
  onMessagePress,
  onFriendPress,
  onRefresh,
  refreshing,
  recommendations,
  recommendationsLoading,
  addingUserId,
  onAddFriend,
  searching,
  fetchingMore,
  onEndReached,
  onStartReached,
}: ContactListProps) {
  const sections = useMemo(
    () => [
      ...(!searching
        ? [
            {
              title: UI_TEXT.SUGGESTED_FRIENDS,
              data: recommendations as ContactRow[],
              recommendations: true,
            },
          ]
        : []),
      {
        title: UI_TEXT.FRIENDS,
        data: contacts as ContactRow[],
        recommendations: false,
      },
    ],
    [contacts, recommendations, searching],
  );
  const [visibleUserIds, setVisibleUserIds] = useState<string[]>([]);
  const presence = usePresenceQuery(visibleUserIds);
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: PRESENCE_CONFIG.VIEWABLE_PERCENT_THRESHOLD,
  }).current;
  const onViewableItemsChanged = useRef(
    ({
      viewableItems,
    }: {
      viewableItems: { item: ContactRow; index?: number | null }[];
    }) => {
      setVisibleUserIds(
        viewableItems.flatMap(token => {
          if (typeof token.index !== 'number') return [];
          const userId =
            'contactUserId' in token.item
              ? token.item.contactUserId
              : token.item.userId;
          return typeof userId === 'string' ? [userId] : [];
        }),
      );
    },
  ).current;
  const renderItem = useCallback(
    ({ item }: { item: ContactRow }) => {
      if (!('contactUserId' in item)) {
        const status = presence.get(item.userId);
        return (
          <RecommendedFriendItem
            recommendation={status ? { ...item, ...status } : item}
            adding={addingUserId === item.userId}
            onAdd={onAddFriend}
            onUserPress={onUserPress}
          />
        );
      }
      return (
        <ContactItem
          contact={
            presence.has(item.contactUserId)
              ? { ...item, ...presence.get(item.contactUserId) }
              : item
          }
          onUserPress={onUserPress}
          onMessagePress={onMessagePress}
          onFriendPress={onFriendPress}
        />
      );
    },
    [
      addingUserId,
      onAddFriend,
      onFriendPress,
      onMessagePress,
      onUserPress,
      presence,
    ],
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        {Array.from({ length: SKELETON_CONFIG.LIST_ITEM_COUNT }, (_, index) => (
          <ListItemSkeleton key={index} />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        renderItem={renderItem}
        keyExtractor={item => ('contactUserId' in item ? item.id : item.userId)}
        contentContainerStyle={[listStyles.content, listStyles.grow]}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) =>
          searching ? null : (
            <Text style={styles.sectionTitle}>{section.title}</Text>
          )
        }
        onEndReached={onEndReached}
        onStartReached={onStartReached}
        onStartReachedThreshold={SEARCH_CONFIG.END_REACHED_THRESHOLD}
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        onEndReachedThreshold={SEARCH_CONFIG.END_REACHED_THRESHOLD}
        renderSectionFooter={({ section }) =>
          section.recommendations ? (
            recommendationsLoading ? (
              <ListItemSkeleton />
            ) : recommendations.length === 0 ? (
              <Text style={styles.noSuggestions}>
                {UI_TEXT.NO_FRIEND_SUGGESTIONS}
              </Text>
            ) : null
          ) : contacts.length === 0 ? (
            <View style={listStyles.centeredState}>
              <Text style={styles.emptyText}>
                {searching
                  ? UI_TEXT.NO_SEARCH_RESULTS
                  : UI_TEXT.NO_CONTACTS_YET}
              </Text>
              {!searching && (
                <Text style={styles.emptySubtext}>
                  {UI_TEXT.ADD_CONTACTS_TO_START_CHATTING}
                </Text>
              )}
            </View>
          ) : null
        }
        ListFooterComponent={
          fetchingMore ? (
            <ActivityIndicator color={colors.primary} style={styles.footer} />
          ) : undefined
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing || false}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSubtle,
  },
  sectionTitle: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  noSuggestions: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.textSubtle,
    fontSize: 14,
  },
  footer: {
    paddingVertical: 16,
  },
});

import React, { useCallback } from 'react';
import {
  FlatList,
  View,
  StyleSheet,
  ListRenderItem,
  Text,
  RefreshControl,
} from 'react-native';
import ContactItem from './ContactItem';
import type { ContactResponse } from '../types/response';
import { colors } from '../theme';
import { listStyles } from '../constants/styles/listStyles';
import { UI_TEXT } from '../constants/uiText';
import ListItemSkeleton from './ListItemSkeleton';
import { SKELETON_CONFIG } from '../constants/skeleton';

type ContactListProps = {
  contacts: ContactResponse[];
  loading?: boolean;
  onContactPress?: (contact: ContactResponse) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
};

export default function ContactList({
  contacts,
  loading,
  onContactPress,
  onRefresh,
  refreshing,
}: ContactListProps) {
  const renderItem = useCallback<ListRenderItem<ContactResponse>>(
    ({ item }) => <ContactItem contact={item} onPress={onContactPress} />,
    [onContactPress],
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
      <FlatList
        data={contacts}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={[listStyles.content, listStyles.grow]}
        ListEmptyComponent={
          <View style={listStyles.centeredState}>
            <Text style={styles.emptyText}>{UI_TEXT.NO_CONTACTS_YET}</Text>
            <Text style={styles.emptySubtext}>
              {UI_TEXT.ADD_CONTACTS_TO_START_CHATTING}
            </Text>
          </View>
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
});

import React from 'react';
import { FlatList, View, StyleSheet, ListRenderItem, Text, ActivityIndicator, RefreshControl } from 'react-native';
import ContactItem from './ContactItem';
import type { ContactResponse } from '../types/response';
import { colors } from '../theme';

type Props = {
  contacts: ContactResponse[];
  loading?: boolean;
  onContactPress?: (contact: ContactResponse) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
};

export default function ContactList({ contacts, loading, onContactPress, onRefresh, refreshing }: Props) {
  const renderItem: ListRenderItem<ContactResponse> = ({ item }) => (
    <ContactItem contact={item} onPress={() => onContactPress?.(item)} />
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={contacts}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>No contacts yet</Text>
            <Text style={styles.emptySubtext}>Add contacts to start chatting</Text>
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
  content: {
    flexGrow: 1,
    paddingBottom: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
});

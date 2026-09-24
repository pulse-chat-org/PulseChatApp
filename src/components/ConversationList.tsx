import React from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import type { ConversationResponse } from '../types/response';
import { colors } from '../theme';

type Props = {
  conversations: ConversationResponse[];
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onPress: (conversation: ConversationResponse) => void;
};

export default function ConversationList({ conversations, loading, refreshing, onRefresh, onPress }: Props) {
  if (loading && !refreshing) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <FlatList
      data={conversations}
      keyExtractor={(item) => item.id}
      contentContainerStyle={conversations.length === 0 ? styles.emptyContent : styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
      ListEmptyComponent={<View style={styles.center}><Text style={styles.emptyTitle}>No conversations yet</Text><Text style={styles.emptyText}>Open Contacts to start a chat</Text></View>}
      renderItem={({ item }) => {
        const name = item.title || `${item.otherFirstName ?? ''} ${item.otherLastName ?? ''}`.trim() || item.otherUsername || 'Conversation';
        return (
          <Pressable style={styles.row} onPress={() => onPress(item)}>
            <View style={styles.body}>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.preview} numberOfLines={1}>{item.lastMessage?.content ?? 'No messages yet'}</Text>
            </View>
            {item.unreadCount > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{item.unreadCount}</Text></View>}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 16 },
  emptyContent: { flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.surface },
  body: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  preview: { marginTop: 4, fontSize: 14, color: colors.textMuted },
  badge: { minWidth: 24, height: 24, borderRadius: 12, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  badgeText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: colors.textMuted },
  emptyText: { marginTop: 8, fontSize: 14, color: colors.textSubtle },
});

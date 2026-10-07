import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { UI_TEXT } from '../constants/uiText';
import { colors } from '../theme';
import type { ConversationResponse } from '../types/response';
import Avatar from './Avatar';

type ConversationItemProps = {
  conversation: ConversationResponse;
  onPress: (conversation: ConversationResponse) => void;
};

function ConversationItem({ conversation, onPress }: ConversationItemProps) {
  const name =
    conversation.title ||
    `${conversation.otherFirstName ?? ''} ${
      conversation.otherLastName ?? ''
    }`.trim() ||
    conversation.otherUsername ||
    UI_TEXT.CONVERSATION;
  const lastMessageSender = conversation.lastMessage?.sentByCurrentUser
    ? UI_TEXT.YOU
    : conversation.otherFirstName || name;
  const lastMessageContent = conversation.lastMessage
    ? conversation.lastMessage.content ?? UI_TEXT.MESSAGE_DELETED
    : UI_TEXT.NO_MESSAGES_YET;
  const preview = conversation.lastMessage
    ? `${lastMessageSender}: ${lastMessageContent}`
    : lastMessageContent;
  const handlePress = useCallback(() => {
    onPress(conversation);
  }, [conversation, onPress]);

  return (
    <Pressable style={styles.row} onPress={handlePress}>
      <Avatar
        userId={conversation.otherUserId ?? undefined}
        url={conversation.otherAvatarUrl}
        fullName={name}
        online={conversation.otherUserOnline ?? false}
      />
      <View style={styles.body}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.preview} numberOfLines={1}>
          {preview}
        </Text>
      </View>
      {conversation.unreadCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{conversation.unreadCount}</Text>
        </View>
      )}
    </Pressable>
  );
}

export default memo(ConversationItem);

const styles = StyleSheet.create({
  row: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  body: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  preview: { marginTop: 4, fontSize: 14, color: colors.textMuted },
  badge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  badgeText: { color: colors.white, fontSize: 12, fontWeight: '700' },
});

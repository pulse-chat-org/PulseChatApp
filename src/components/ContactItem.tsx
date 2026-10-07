import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Check, MessageCircle } from 'lucide-react-native';
import type { ContactResponse } from '../types/response';
import { colors } from '../theme';
import Avatar from './Avatar';
import { UI_TEXT } from '../constants/uiText';
import { ACCESSIBILITY_LABELS } from '../constants/uiText';
import AppButton from './AppButton';

type ContactItemProps = {
  contact: ContactResponse;
  onUserPress: (userId: string) => void;
  onMessagePress: (contact: ContactResponse) => void;
  onFriendPress: (contact: ContactResponse) => void;
};

function ContactItem({
  contact,
  onUserPress,
  onMessagePress,
  onFriendPress,
}: ContactItemProps) {
  const displayName =
    contact.alias ||
    `${contact.firstName} ${contact.lastName}`.trim() ||
    contact.username;
  const handleUserPress = useCallback(() => {
    onUserPress(contact.contactUserId);
  }, [contact.contactUserId, onUserPress]);
  const handleMessagePress = useCallback(() => {
    onMessagePress(contact);
  }, [contact, onMessagePress]);
  const handleFriendPress = useCallback(() => {
    onFriendPress(contact);
  }, [contact, onFriendPress]);

  return (
    <View style={styles.container}>
      <Pressable style={styles.user} onPress={handleUserPress}>
        <Avatar
          userId={contact.contactUserId}
          url={contact.avatarUrl}
          fullName={displayName}
          online={contact.online}
        />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.username} numberOfLines={1}>
            @{contact.username} -{' '}
            {contact.online ? UI_TEXT.ONLINE : UI_TEXT.OFFLINE}
          </Text>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <AppButton
          title=""
          icon={MessageCircle}
          variant="ghost"
          compact
          onPress={handleMessagePress}
          accessibilityLabel={`${ACCESSIBILITY_LABELS.MESSAGE_USER} ${displayName}`}
        />
        <AppButton
          title={UI_TEXT.FRIEND}
          icon={Check}
          variant="secondary"
          compact
          onPress={handleFriendPress}
          accessibilityLabel={`${ACCESSIBILITY_LABELS.MANAGE_FRIEND} ${displayName}`}
        />
      </View>
    </View>
  );
}

export default memo(ContactItem);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  user: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  username: {
    fontSize: 14,
    color: colors.textMuted,
  },
});

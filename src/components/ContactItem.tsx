import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import type { ContactResponse } from '../types/response';
import { colors } from '../theme';
import Avatar from './Avatar';

type ContactItemProps = {
  contact: ContactResponse;
  onPress?: (contact: ContactResponse) => void;
};

function ContactItem({ contact, onPress }: ContactItemProps) {
  const displayName =
    contact.alias ||
    `${contact.firstName} ${contact.lastName}`.trim() ||
    contact.username;
  const handlePress = useCallback(() => {
    onPress?.(contact);
  }, [contact, onPress]);

  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <Avatar url={contact.avatarUrl} fullName={displayName} />
      <View style={styles.info}>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.username}>@{contact.username}</Text>
      </View>
      <View>
        <ChevronRight
          color={colors.textSubtle}
          size={22}
          strokeWidth={2}
          accessibilityElementsHidden
        />
      </View>
    </Pressable>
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

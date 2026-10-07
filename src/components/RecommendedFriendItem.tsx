import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { UserPlus } from 'lucide-react-native';
import type { ContactRecommendationResponse } from '../types/response';
import { colors } from '../theme';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import AppButton from './AppButton';
import Avatar from './Avatar';

type RecommendedFriendItemProps = {
  recommendation: ContactRecommendationResponse;
  adding: boolean;
  onAdd: (userId: string) => void;
  onUserPress: (userId: string) => void;
};

function RecommendedFriendItem({
  recommendation,
  adding,
  onAdd,
  onUserPress,
}: RecommendedFriendItemProps) {
  const displayName =
    `${recommendation.firstName ?? ''} ${
      recommendation.lastName ?? ''
    }`.trim() || recommendation.username;
  const handleAdd = useCallback(() => {
    onAdd(recommendation.userId);
  }, [onAdd, recommendation.userId]);
  const handleUserPress = useCallback(() => {
    onUserPress(recommendation.userId);
  }, [onUserPress, recommendation.userId]);

  return (
    <View style={styles.container}>
      <Pressable style={styles.user} onPress={handleUserPress}>
        <Avatar
          userId={recommendation.userId}
          url={recommendation.avatarUrl}
          fullName={displayName}
          online={recommendation.online}
        />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.username} numberOfLines={1}>
            @{recommendation.username}
          </Text>
        </View>
      </Pressable>
      <AppButton
        title={UI_TEXT.ADD_FRIEND}
        icon={UserPlus}
        compact
        loading={adding}
        onPress={handleAdd}
        accessibilityLabel={`${ACCESSIBILITY_LABELS.ADD_FRIEND} ${displayName}`}
      />
    </View>
  );
}

export default memo(RecommendedFriendItem);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
  },
  info: {
    flex: 1,
  },
  user: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  username: {
    color: colors.textMuted,
    fontSize: 14,
  },
});

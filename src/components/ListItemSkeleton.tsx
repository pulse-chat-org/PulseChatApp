import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AVATAR_SIZES } from '../constants/avatar';
import { SKELETON_DIMENSIONS } from '../constants/skeleton';
import { colors } from '../theme';
import Skeleton, { SkeletonGroup } from './Skeleton';

export default function ListItemSkeleton() {
  return (
    <SkeletonGroup style={styles.row}>
      <Skeleton
        width={AVATAR_SIZES.DEFAULT}
        height={AVATAR_SIZES.DEFAULT}
        borderRadius={AVATAR_SIZES.DEFAULT / 2}
      />
      <View style={styles.body}>
        <Skeleton
          width={SKELETON_DIMENSIONS.LIST_NAME_WIDTH}
          height={SKELETON_DIMENSIONS.LIST_NAME_HEIGHT}
          borderRadius={SKELETON_DIMENSIONS.TEXT_RADIUS}
        />
        <Skeleton
          width={SKELETON_DIMENSIONS.LIST_SECONDARY_WIDTH}
          height={SKELETON_DIMENSIONS.LIST_SECONDARY_HEIGHT}
          borderRadius={SKELETON_DIMENSIONS.TEXT_RADIUS}
        />
      </View>
    </SkeletonGroup>
  );
}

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
  body: {
    flex: 1,
    gap: 8,
  },
});

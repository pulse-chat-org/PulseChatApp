import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SKELETON_CONFIG, SKELETON_DIMENSIONS } from '../constants/skeleton';
import Skeleton, { SkeletonGroup } from './Skeleton';

export default function MessageListSkeleton() {
  return (
    <SkeletonGroup style={styles.container}>
      {SKELETON_DIMENSIONS.MESSAGE_WIDTHS.map((width, index) => (
        <View
          key={`${index}-${width}`}
          style={
            index < SKELETON_CONFIG.MESSAGE_INCOMING_COUNT
              ? styles.incoming
              : styles.outgoing
          }
        >
          <Skeleton
            width={width}
            height={SKELETON_DIMENSIONS.MESSAGE_HEIGHT}
            borderRadius={SKELETON_DIMENSIONS.MESSAGE_RADIUS}
          />
        </View>
      ))}
    </SkeletonGroup>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  incoming: {
    alignItems: 'flex-start',
  },
  outgoing: {
    alignItems: 'flex-end',
  },
});

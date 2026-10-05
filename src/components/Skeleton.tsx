import React, { useEffect, useRef } from 'react';
import {
  Animated,
  type DimensionValue,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { SKELETON_CONFIG } from '../constants/skeleton';
import { colors } from '../theme';

type SkeletonProps = {
  width: DimensionValue;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
};

type SkeletonGroupProps = {
  children: React.ReactNode;
  style?: ViewStyle;
};

export function SkeletonGroup({ children, style }: SkeletonGroupProps) {
  const opacity = useRef(
    new Animated.Value(SKELETON_CONFIG.MIN_OPACITY),
  ).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: SKELETON_CONFIG.MAX_OPACITY,
          duration: SKELETON_CONFIG.PULSE_DURATION_MS,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: SKELETON_CONFIG.MIN_OPACITY,
          duration: SKELETON_CONFIG.PULSE_DURATION_MS,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[style, { opacity }]}
    >
      {children}
    </Animated.View>
  );
}

export default function Skeleton({
  width,
  height,
  borderRadius = 0,
  style,
}: SkeletonProps) {
  return (
    <View
      style={[styles.placeholder, { width, height, borderRadius }, style]}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.border,
  },
});

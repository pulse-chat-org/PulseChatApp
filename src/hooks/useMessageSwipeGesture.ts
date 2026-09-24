import { useMemo } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { MESSAGE_SWIPE_CONFIG } from '../constants/messages';

type UseMessageSwipeGestureProps = {
  enabled: boolean;
  swipesLeft: boolean;
  onSwipeAction: () => void;
};

export function useMessageSwipeGesture({
  enabled,
  swipesLeft,
  onSwipeAction,
}: UseMessageSwipeGestureProps) {
  const translationX = useSharedValue(0);

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(enabled)
        .activeOffsetX([
          -MESSAGE_SWIPE_CONFIG.ACTIVATION_DISTANCE,
          MESSAGE_SWIPE_CONFIG.ACTIVATION_DISTANCE,
        ])
        .failOffsetY([
          -MESSAGE_SWIPE_CONFIG.VERTICAL_FAIL_DISTANCE,
          MESSAGE_SWIPE_CONFIG.VERTICAL_FAIL_DISTANCE,
        ])
        .onUpdate(event => {
          translationX.value = swipesLeft
            ? Math.max(
                -MESSAGE_SWIPE_CONFIG.MAX_TRANSLATION,
                Math.min(0, event.translationX),
              )
            : Math.min(
                MESSAGE_SWIPE_CONFIG.MAX_TRANSLATION,
                Math.max(0, event.translationX),
              );
        })
        .onEnd(() => {
          if (
            Math.abs(translationX.value) >=
            MESSAGE_SWIPE_CONFIG.ACTION_THRESHOLD
          ) {
            runOnJS(onSwipeAction)();
          }
          translationX.value = withSpring(0, {
            damping: MESSAGE_SWIPE_CONFIG.SPRING_DAMPING,
            stiffness: MESSAGE_SWIPE_CONFIG.SPRING_STIFFNESS,
          });
        }),
    [enabled, onSwipeAction, swipesLeft, translationX],
  );

  const animatedContentStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translationX.value }],
  }));

  const animatedActionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      Math.abs(translationX.value),
      [0, MESSAGE_SWIPE_CONFIG.ACTION_THRESHOLD],
      [0, 1],
    ),
  }));

  return { gesture, animatedContentStyle, animatedActionStyle };
}

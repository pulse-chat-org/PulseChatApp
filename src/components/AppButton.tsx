import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors } from '../theme';

type AppButtonProps = {
  title: string;
  icon?: LucideIcon;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  compact?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export default function AppButton({
  title,
  icon: Icon,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  compact = false,
  accessibilityLabel,
  style,
  textStyle,
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const isPrimary = variant === 'primary';
  const isGhost = variant === 'ghost';
  const isDanger = variant === 'danger';
  const foregroundColor = isPrimary
    ? colors.white
    : isDanger
    ? colors.error
    : colors.borderStrong;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.regular,
        isPrimary
          ? styles.primary
          : isGhost
          ? styles.ghost
          : isDanger
          ? styles.danger
          : styles.secondary,
        pressed &&
          !isDisabled &&
          (isPrimary
            ? styles.primaryPressed
            : isGhost || isDanger
            ? styles.ghostPressed
            : styles.secondaryPressed),
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foregroundColor} />
      ) : (
        <View style={styles.content}>
          {Icon && (
            <Icon
              color={foregroundColor}
              size={compact ? 18 : 20}
              strokeWidth={2.25}
              accessibilityElementsHidden
            />
          )}
          {Boolean(title) && (
            <Text
              style={[
                styles.text,
                isPrimary
                  ? styles.primaryText
                  : isDanger
                  ? styles.dangerText
                  : styles.secondaryText,
                textStyle,
              ]}
            >
              {title}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 0,
    shadowColor: colors.borderStrong,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.18,
    shadowRadius: 3,
    elevation: 3,
  },
  regular: {
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  compact: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  primary: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  primaryPressed: {
    borderColor: colors.primaryPressed,
    backgroundColor: colors.primaryPressed,
  },
  secondary: {
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },
  secondaryPressed: {
    backgroundColor: colors.neutralPressed,
  },
  ghost: {
    borderColor: 'transparent',
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  ghostPressed: {
    backgroundColor: colors.neutralPressed,
  },
  danger: {
    borderColor: colors.inputBorder,
    backgroundColor: colors.white,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: {
    color: colors.white,
  },
  secondaryText: {
    color: colors.borderStrong,
  },
  dangerText: {
    color: colors.error,
  },
});

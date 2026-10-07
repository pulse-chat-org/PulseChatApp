import React, { PropsWithChildren, ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import useBlockBack from '../hooks/useBlockBack';
import { colors } from '../theme';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { fullScreenImageStyles } from '../constants/styles/fullScreenImageStyles';
import AppButton from './AppButton';
import {
  KEYBOARD_AVOIDING_BEHAVIORS,
  PLATFORMS,
  SCREEN_SAFE_AREA_EDGES,
} from '../constants/platform';
import useKeyboardVisible from '../hooks/useKeyboardVisible';

const commonBackground = require('../assets/bg-common.png');

type ScreenContainerProps = PropsWithChildren<{
  title: string;
  isBlockedBack: boolean;
  headerRight?: ReactNode;
  titleLeading?: ReactNode;
  centerTitle?: boolean;
}>;

export default function ScreenContainer({
  title,
  isBlockedBack,
  headerRight,
  titleLeading,
  centerTitle = false,
  children,
}: ScreenContainerProps) {
  const navigation = useNavigation();
  const canGoBack = navigation.canGoBack();
  const isKeyboardVisible = useKeyboardVisible();
  useBlockBack(isBlockedBack);

  return (
    <View style={fullScreenImageStyles.background}>
      <Image
        source={commonBackground}
        resizeMode="cover"
        style={fullScreenImageStyles.image}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <KeyboardAvoidingView
        behavior={
          Platform.OS === PLATFORMS.IOS
            ? KEYBOARD_AVOIDING_BEHAVIORS.IOS
            : KEYBOARD_AVOIDING_BEHAVIORS.ANDROID
        }
        style={styles.keyboardContainer}
      >
        <SafeAreaView
          style={fullScreenImageStyles.container}
          edges={
            isKeyboardVisible
              ? SCREEN_SAFE_AREA_EDGES.KEYBOARD_VISIBLE
              : SCREEN_SAFE_AREA_EDGES.KEYBOARD_HIDDEN
          }
        >
          <View style={styles.header}>
            {!isBlockedBack && canGoBack && (
              <AppButton
                title={title ? '' : UI_TEXT.BACK}
                icon={ChevronLeft}
                variant="ghost"
                compact
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                accessibilityLabel={ACCESSIBILITY_LABELS.GO_BACK}
              />
            )}
            <View
              style={[
                styles.titleContainer,
                centerTitle && styles.centeredTitleContainer,
              ]}
            >
              {titleLeading}
              <Text
                style={[styles.title, centerTitle && styles.centeredTitle]}
                numberOfLines={1}
              >
                {title}
              </Text>
            </View>
            {headerRight}
          </View>
          <View style={styles.content}>{children}</View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'transparent',
  },
  backButton: {
    paddingHorizontal: 8,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  centeredTitleContainer: {
    position: 'absolute',
    top: 0,
    right: 64,
    bottom: 0,
    left: 64,
    justifyContent: 'center',
  },
  centeredTitle: {
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
});

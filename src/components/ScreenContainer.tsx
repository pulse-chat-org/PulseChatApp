import React, { PropsWithChildren, ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import useBlockBack from '../hooks/useBlockBack';
import { colors } from '../theme';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { fullScreenImageStyles } from '../constants/styles/fullScreenImageStyles';
import AppButton from './AppButton';

const commonBackground = require('../assets/bg-common.png');

type ScreenContainerProps = PropsWithChildren<{
  title: string;
  isBlockedBack: boolean;
  headerRight?: ReactNode;
  titleLeading?: ReactNode;
}>;

export default function ScreenContainer({
  title,
  isBlockedBack,
  headerRight,
  titleLeading,
  children,
}: ScreenContainerProps) {
  const navigation = useNavigation();
  const canGoBack = navigation.canGoBack();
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
      <SafeAreaView
        style={fullScreenImageStyles.container}
        edges={['top', 'bottom']}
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
          <View style={styles.titleContainer}>
            {titleLeading}
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          </View>
          {headerRight}
        </View>
        <View style={styles.content}>{children}</View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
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
  content: {
    flex: 1,
  },
});

import React, { PropsWithChildren, ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import useBlockBack from '../hooks/useBlockBack';
import { colors } from '../theme';

const commonBackground = require('../assets/bg-common.png');

type Props = PropsWithChildren<{
  title: string;
  isBlockedBack: boolean;
  headerRight?: ReactNode;
}>;

export default function ScreenContainer({
  title,
  isBlockedBack,
  headerRight,
  children,
}: Props) {
  const navigation = useNavigation();
  useBlockBack(isBlockedBack);

  return (
    <View style={styles.background}>
      <Image
        source={commonBackground}
        resizeMode="cover"
        style={styles.backgroundImage}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          {!isBlockedBack && (
            <Pressable
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <ChevronLeft
                color={colors.text}
                size={24}
                strokeWidth={2.25}
                accessibilityElementsHidden
              />
              {!title && <Text style={styles.backLabel}>Back</Text>}
            </Pressable>
          )}
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {headerRight}
        </View>
        <View style={styles.content}>{children}</View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%'
  },
  container: {
    flex: 1,
  },
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'transparent',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  backLabel: {
    marginLeft: 2,
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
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

import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Bell,
  MessageCircle,
  UserRound,
  UsersRound,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { DASHBOARD_VIEWS, UI_TEXT } from '../constants/uiText';
import { colors } from '../theme';

type DashboardView = (typeof DASHBOARD_VIEWS)[keyof typeof DASHBOARD_VIEWS];

type DashboardBottomNavigationProps = {
  activeView: DashboardView;
  onViewChange: (view: DashboardView) => void;
  onMePress: () => void;
};

type NavigationItemProps = {
  active: boolean;
  icon: LucideIcon;
  label: string;
  onPress: () => void;
};

function NavigationItem({
  active,
  icon: Icon,
  label,
  onPress,
}: NavigationItemProps) {
  const color = active ? colors.primary : colors.textMuted;

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
    >
      <Icon color={color} size={23} strokeWidth={active ? 2.5 : 2} />
      <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
    </Pressable>
  );
}

function DashboardBottomNavigation({
  activeView,
  onViewChange,
  onMePress,
}: DashboardBottomNavigationProps) {
  return (
    <View style={styles.container}>
      <NavigationItem
        active={activeView === DASHBOARD_VIEWS.MESSAGES}
        icon={MessageCircle}
        label={UI_TEXT.MESSAGES}
        onPress={() => onViewChange(DASHBOARD_VIEWS.MESSAGES)}
      />
      <NavigationItem
        active={activeView === DASHBOARD_VIEWS.CONTACTS}
        icon={UsersRound}
        label={UI_TEXT.CONTACTS}
        onPress={() => onViewChange(DASHBOARD_VIEWS.CONTACTS)}
      />
      <NavigationItem
        active={activeView === DASHBOARD_VIEWS.NOTIFICATIONS}
        icon={Bell}
        label={UI_TEXT.NOTIFICATIONS}
        onPress={() => onViewChange(DASHBOARD_VIEWS.NOTIFICATIONS)}
      />
      <NavigationItem
        active={false}
        icon={UserRound}
        label={UI_TEXT.ME}
        onPress={onMePress}
      />
    </View>
  );
}

export default memo(DashboardBottomNavigation);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 4,
    minHeight: 64,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 8,
    paddingTop: 6,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 4,
    paddingVertical: 5,
  },
  itemPressed: {
    backgroundColor: colors.neutralPressed,
  },
  label: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  activeLabel: {
    color: colors.primary,
    fontWeight: '700',
  },
});

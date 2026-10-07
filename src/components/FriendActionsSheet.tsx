import React, { forwardRef, useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { UserMinus, X } from 'lucide-react-native';
import type { ContactResponse } from '../types/response';
import { FRIEND_ACTIONS_SHEET } from '../constants/friendship';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { colors } from '../theme';
import AppButton from './AppButton';

type FriendActionsSheetProps = {
  contact: ContactResponse | null;
  removing: boolean;
  onRequestClose: () => void;
  onDismiss: () => void;
  onUnfriend: () => void;
};

const FriendActionsSheet = forwardRef<
  BottomSheetModal,
  FriendActionsSheetProps
>(({ contact, removing, onRequestClose, onDismiss, onUnfriend }, ref) => {
  const snapPoints = useMemo(() => [...FRIEND_ACTIONS_SHEET.SNAP_POINTS], []);
  const displayName = contact
    ? contact.alias ||
      `${contact.firstName ?? ''} ${contact.lastName ?? ''}`.trim() ||
      contact.username
    : '';
  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={FRIEND_ACTIONS_SHEET.BACKDROP_APPEARS_ON_INDEX}
        disappearsOnIndex={FRIEND_ACTIONS_SHEET.BACKDROP_DISAPPEARS_ON_INDEX}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={snapPoints}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      onDismiss={onDismiss}
    >
      <BottomSheetView style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleGroup}>
            <Text style={styles.title}>{UI_TEXT.FRIEND_ACTIONS}</Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {displayName}
            </Text>
          </View>
          <AppButton
            title=""
            icon={X}
            variant="ghost"
            compact
            onPress={onRequestClose}
            accessibilityLabel={ACCESSIBILITY_LABELS.CLOSE_FRIEND_ACTIONS}
          />
        </View>
        <AppButton
          title={UI_TEXT.UNFRIEND}
          icon={UserMinus}
          variant="danger"
          loading={removing}
          onPress={onUnfriend}
          accessibilityLabel={`${ACCESSIBILITY_LABELS.UNFRIEND} ${displayName}`}
        />
      </BottomSheetView>
    </BottomSheetModal>
  );
});

FriendActionsSheet.displayName = 'FriendActionsSheet';

export default FriendActionsSheet;

const styles = StyleSheet.create({
  content: {
    gap: 20,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleGroup: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
  },
});

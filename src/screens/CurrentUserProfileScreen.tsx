import React, { useCallback } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { ImageUp, LogOut, Pencil } from 'lucide-react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import AppButton from '../components/AppButton';
import Avatar from '../components/Avatar';
import ScreenContainer from '../components/ScreenContainer';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { LOGOUT_REASON } from '../constants/auth';
import { AVATAR_SIZES } from '../constants/avatar';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { SCREENS } from '../constants/navigation';
import {
  PROFILE_IMAGE_CONTENT_TYPES,
  PROFILE_IMAGE_DEFAULT_FILE_NAME,
  PROFILE_IMAGE_MIME_ALIASES,
  PROFILE_IMAGE_PICKER_OPTIONS,
} from '../constants/imagePicker';
import { useLogoutMutation } from '../hooks/mutations/useAuthMutations';
import { useUpdateCurrentUserProfileMutation } from '../hooks/mutations/useUserMutations';
import type { RootStackParamList } from '../navigations';
import { guestSession } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { colors } from '../theme';
import { isSessionExpiredError } from '../api/errors';

export default function CurrentUserProfileScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.auth.profile);
  const logoutMutation = useLogoutMutation();
  const updateProfileMutation = useUpdateCurrentUserProfileMutation();
  const fullName = profile
    ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim() ||
      profile.username
    : UI_TEXT.CURRENT_USER_PROFILE;

  const handleLogout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
      dispatch(guestSession(LOGOUT_REASON.MANUAL));
    } catch (error) {
      if (isSessionExpiredError(error)) return;
      Alert.alert(
        ALERT_MESSAGES.LOGOUT_ERROR.title,
        ALERT_MESSAGES.LOGOUT_ERROR.message,
      );
    }
  }, [dispatch, logoutMutation]);

  const handleEditProfile = useCallback(() => {
    navigation.navigate(SCREENS.EDIT_USER_PROFILE_SCREEN);
  }, [navigation]);

  const handleChangeAvatar = useCallback(async () => {
    try {
      const result = await launchImageLibrary(PROFILE_IMAGE_PICKER_OPTIONS);
      const asset = result.assets?.[0];
      if (result.didCancel || !asset) return;

      const rawType = asset.type?.trim().toLowerCase();
      const contentType = rawType
        ? PROFILE_IMAGE_MIME_ALIASES[rawType] ?? rawType
        : undefined;

      if (
        !asset.uri ||
        !contentType ||
        !PROFILE_IMAGE_CONTENT_TYPES.includes(
          contentType as (typeof PROFILE_IMAGE_CONTENT_TYPES)[number],
        )
      ) {
        Alert.alert(
          ALERT_MESSAGES.AVATAR_TYPE_UNSUPPORTED.title,
          ALERT_MESSAGES.AVATAR_TYPE_UNSUPPORTED.message,
        );
        return;
      }

      await updateProfileMutation.mutateAsync({
        avatar: {
          uri: asset.uri,
          type: contentType,
          name: asset.fileName ?? PROFILE_IMAGE_DEFAULT_FILE_NAME,
        },
      });
    } catch (error) {
      if (isSessionExpiredError(error)) return;
      Alert.alert(
        ALERT_MESSAGES.AVATAR_UPDATE_ERROR.title,
        ALERT_MESSAGES.AVATAR_UPDATE_ERROR.message,
      );
    }
  }, [updateProfileMutation]);

  return (
    <ScreenContainer title="" isBlockedBack={false}>
      <View style={styles.content}>
        <Avatar
          currentUser
          userId={profile?.id}
          url={profile?.avatarUrl}
          fullName={fullName}
          size={AVATAR_SIZES.PROFILE}
        />
        <Text style={styles.fullName}>{fullName}</Text>
        <AppButton
          title={UI_TEXT.CHANGE_AVATAR}
          icon={ImageUp}
          variant="secondary"
          loading={updateProfileMutation.isPending}
          onPress={handleChangeAvatar}
          accessibilityLabel={ACCESSIBILITY_LABELS.CHANGE_PROFILE_AVATAR}
          style={styles.actionButton}
        />
        <AppButton
          title={UI_TEXT.EDIT_PROFILE}
          icon={Pencil}
          variant="secondary"
          onPress={handleEditProfile}
          accessibilityLabel={ACCESSIBILITY_LABELS.EDIT_CURRENT_USER_PROFILE}
          style={styles.actionButton}
        />
        <AppButton
          title={UI_TEXT.LOGOUT}
          icon={LogOut}
          variant="danger"
          loading={logoutMutation.isPending}
          onPress={handleLogout}
          style={styles.logoutButton}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: 14,
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  fullName: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
  },
  logoutButton: {
    alignSelf: 'stretch',
    marginTop: 10,
  },
  actionButton: {
    alignSelf: 'stretch',
  },
});

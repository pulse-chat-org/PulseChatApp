import React, { useCallback, useEffect, useRef } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import {
  type NavigationProp,
  type RouteProp,
  useNavigation,
} from '@react-navigation/native';
import { Check, MessageCircle, UserPlus } from 'lucide-react-native';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import Avatar from '../components/Avatar';
import ScreenContainer from '../components/ScreenContainer';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { AVATAR_SIZES } from '../constants/avatar';
import { SCREENS } from '../constants/navigation';
import { UI_TEXT } from '../constants/uiText';
import { useUserProfileQuery } from '../hooks/queries/useUserQueries';
import type { RootStackParamList } from '../navigations';
import { colors } from '../theme';
import { isSessionExpiredError } from '../api/errors';
import Skeleton, { SkeletonGroup } from '../components/Skeleton';
import { SKELETON_DIMENSIONS } from '../constants/skeleton';
import AppButton from '../components/AppButton';
import FriendActionsSheet from '../components/FriendActionsSheet';
import {
  useAddFriendMutation,
  useUnfriendMutation,
} from '../hooks/mutations/useContactMutations';
import { useOpenConversationMutation } from '../hooks/mutations/useConversationMutations';
import { useContactRelationshipQuery } from '../hooks/queries/useContactQueries';
import { ACCESSIBILITY_LABELS } from '../constants/uiText';

type UserProfileScreenProps = {
  route: RouteProp<RootStackParamList, typeof SCREENS.USER_PROFILE_SCREEN>;
};

export default function UserProfileScreen({ route }: UserProfileScreenProps) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const profileQuery = useUserProfileQuery(route.params.userId);
  const relationshipQuery = useContactRelationshipQuery(route.params.userId);
  const addFriendMutation = useAddFriendMutation();
  const unfriendMutation = useUnfriendMutation();
  const openConversationMutation = useOpenConversationMutation();
  const friendActionsSheetRef = useRef<BottomSheetModal>(null);
  const profile = profileQuery.data;
  const contact = relationshipQuery.data?.contact ?? null;
  const fullName = profile
    ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim() ||
      profile.username
    : UI_TEXT.USER_PROFILE;

  useEffect(() => {
    if (profileQuery.isError && !isSessionExpiredError(profileQuery.error)) {
      Alert.alert(
        ALERT_MESSAGES.USER_PROFILE_LOAD_ERROR.title,
        ALERT_MESSAGES.USER_PROFILE_LOAD_ERROR.message,
      );
    }
  }, [profileQuery.error, profileQuery.isError]);

  useEffect(() => {
    if (
      relationshipQuery.isError &&
      !isSessionExpiredError(relationshipQuery.error)
    ) {
      Alert.alert(
        ALERT_MESSAGES.CONTACTS_LOAD_ERROR.title,
        ALERT_MESSAGES.CONTACTS_LOAD_ERROR.message,
      );
    }
  }, [relationshipQuery.error, relationshipQuery.isError]);

  const handleMessage = useCallback(async () => {
    if (!contact) return;
    try {
      const conversation = await openConversationMutation.mutateAsync(
        contact.id,
      );
      navigation.navigate(SCREENS.CHAT_SCREEN, { contact, conversation });
    } catch (error) {
      if (isSessionExpiredError(error)) return;
      Alert.alert(
        ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.title,
        ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.message,
      );
    }
  }, [contact, navigation, openConversationMutation]);

  const handleAddFriend = useCallback(async () => {
    try {
      await addFriendMutation.mutateAsync(route.params.userId);
    } catch (error) {
      if (isSessionExpiredError(error)) return;
      Alert.alert(
        ALERT_MESSAGES.CONTACT_ADD_ERROR.title,
        ALERT_MESSAGES.CONTACT_ADD_ERROR.message,
      );
    }
  }, [addFriendMutation, route.params.userId]);

  const handleUnfriend = useCallback(() => {
    if (!contact) return;
    Alert.alert(
      ALERT_MESSAGES.CONTACT_REMOVE_CONFIRMATION.title,
      ALERT_MESSAGES.CONTACT_REMOVE_CONFIRMATION.message,
      [
        { text: UI_TEXT.NO, style: 'cancel' },
        {
          text: UI_TEXT.YES,
          style: 'destructive',
          onPress: () => {
            unfriendMutation.mutate(
              {
                contactId: contact.id,
                userId: route.params.userId,
              },
              {
                onSuccess: () => friendActionsSheetRef.current?.dismiss(),
                onError: error => {
                  if (isSessionExpiredError(error)) return;
                  Alert.alert(
                    ALERT_MESSAGES.CONTACT_REMOVE_ERROR.title,
                    ALERT_MESSAGES.CONTACT_REMOVE_ERROR.message,
                  );
                },
              },
            );
          },
        },
      ],
    );
  }, [contact, route.params.userId, unfriendMutation]);

  return (
    <>
      <ScreenContainer
        title={UI_TEXT.USER_PROFILE}
        isBlockedBack={false}
        centerTitle
      >
        {profileQuery.isPending ? (
          <SkeletonGroup style={styles.profileHeader}>
            <Skeleton
              width={AVATAR_SIZES.PROFILE}
              height={AVATAR_SIZES.PROFILE}
              borderRadius={AVATAR_SIZES.PROFILE / 2}
            />
            <Skeleton
              width={SKELETON_DIMENSIONS.PROFILE_NAME_WIDTH}
              height={SKELETON_DIMENSIONS.PROFILE_NAME_HEIGHT}
              borderRadius={SKELETON_DIMENSIONS.TEXT_RADIUS}
            />
          </SkeletonGroup>
        ) : (
          <View style={styles.profileHeader}>
            <Avatar
              userId={route.params.userId}
              url={profile?.avatarUrl}
              fullName={fullName}
              size={AVATAR_SIZES.PROFILE}
              online={profile?.online ?? contact?.online ?? false}
            />
            <Text style={styles.fullName}>{fullName}</Text>
            <View style={styles.actions}>
              <AppButton
                title=""
                icon={MessageCircle}
                variant="ghost"
                disabled={!contact}
                loading={openConversationMutation.isPending}
                onPress={handleMessage}
                accessibilityLabel={`${ACCESSIBILITY_LABELS.MESSAGE_USER} ${fullName}`}
              />
              {contact ? (
                <AppButton
                  title={UI_TEXT.FRIEND}
                  icon={Check}
                  variant="secondary"
                  onPress={() => friendActionsSheetRef.current?.present()}
                  accessibilityLabel={`${ACCESSIBILITY_LABELS.MANAGE_FRIEND} ${fullName}`}
                />
              ) : (
                <AppButton
                  title={UI_TEXT.ADD_FRIEND}
                  icon={UserPlus}
                  loading={addFriendMutation.isPending}
                  onPress={handleAddFriend}
                  accessibilityLabel={`${ACCESSIBILITY_LABELS.ADD_FRIEND} ${fullName}`}
                />
              )}
            </View>
          </View>
        )}
      </ScreenContainer>
      <FriendActionsSheet
        ref={friendActionsSheetRef}
        contact={contact}
        removing={unfriendMutation.isPending}
        onRequestClose={() => friendActionsSheetRef.current?.dismiss()}
        onDismiss={() => undefined}
        onUnfriend={handleUnfriend}
      />
    </>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});

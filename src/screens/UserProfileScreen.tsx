import React, { useEffect } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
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

type UserProfileScreenProps = {
  route: RouteProp<RootStackParamList, typeof SCREENS.USER_PROFILE_SCREEN>;
};

export default function UserProfileScreen({ route }: UserProfileScreenProps) {
  const profileQuery = useUserProfileQuery(route.params.userId);
  const profile = profileQuery.data;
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

  return (
    <ScreenContainer title="" isBlockedBack={false}>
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
            url={profile?.avatarUrl}
            fullName={fullName}
            size={AVATAR_SIZES.PROFILE}
          />
          <Text style={styles.fullName}>{fullName}</Text>
        </View>
      )}
    </ScreenContainer>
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
});

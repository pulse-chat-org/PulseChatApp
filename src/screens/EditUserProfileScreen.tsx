import React, { useCallback } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { Save } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import AppButton from '../components/AppButton';
import ScreenContainer from '../components/ScreenContainer';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { FORM_MODE } from '../constants/forms';
import { PLATFORMS } from '../constants/platform';
import { authFormStyles } from '../constants/styles/authFormStyles';
import { authScreenStyles } from '../constants/styles/authScreenStyles';
import { UI_TEXT } from '../constants/uiText';
import { useUpdateCurrentUserProfileMutation } from '../hooks/mutations/useUserMutations';
import { useAppSelector } from '../store/hooks';
import { colors } from '../theme';
import type { UserProfileFormValues } from '../types/form';
import { isSessionExpiredError } from '../api/errors';

export default function EditUserProfileScreen() {
  const navigation = useNavigation();
  const profile = useAppSelector(state => state.auth.profile);
  const updateProfileMutation = useUpdateCurrentUserProfileMutation();
  const {
    control,
    handleSubmit,
    formState: { isDirty },
  } = useForm<UserProfileFormValues>({
    defaultValues: {
      firstName: profile?.firstName ?? '',
      lastName: profile?.lastName ?? '',
      phoneNumber: profile?.phoneNumber ?? '',
    },
    mode: FORM_MODE.ON_CHANGE,
  });

  const handleSave = useCallback(
    async (values: UserProfileFormValues) => {
      try {
        await updateProfileMutation.mutateAsync({
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          phoneNumber: values.phoneNumber.trim(),
        });
        navigation.goBack();
      } catch (error) {
        if (isSessionExpiredError(error)) return;
        Alert.alert(
          ALERT_MESSAGES.USER_PROFILE_UPDATE_ERROR.title,
          ALERT_MESSAGES.USER_PROFILE_UPDATE_ERROR.message,
        );
      }
    },
    [navigation, updateProfileMutation],
  );

  return (
    <ScreenContainer title="" isBlockedBack={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === PLATFORMS.IOS ? 'padding' : undefined}
        style={authScreenStyles.container}
      >
        <ScrollView
          contentContainerStyle={authScreenStyles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={authScreenStyles.heading}>{UI_TEXT.EDIT_PROFILE}</Text>
          <View style={authFormStyles.form}>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onBlur, onChange, value } }) => (
                <TextInput
                  accessibilityLabel={UI_TEXT.FIRST_NAME}
                  placeholder={UI_TEXT.FIRST_NAME}
                  placeholderTextColor={colors.textMuted}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  style={authFormStyles.input}
                />
              )}
            />
            <Controller
              control={control}
              name="lastName"
              render={({ field: { onBlur, onChange, value } }) => (
                <TextInput
                  accessibilityLabel={UI_TEXT.LAST_NAME}
                  placeholder={UI_TEXT.LAST_NAME}
                  placeholderTextColor={colors.textMuted}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  style={authFormStyles.input}
                />
              )}
            />
            <Controller
              control={control}
              name="phoneNumber"
              render={({ field: { onBlur, onChange, value } }) => (
                <TextInput
                  accessibilityLabel={UI_TEXT.PHONE_NUMBER}
                  keyboardType="phone-pad"
                  placeholder={UI_TEXT.PHONE_NUMBER}
                  placeholderTextColor={colors.textMuted}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  style={authFormStyles.input}
                />
              )}
            />
            <AppButton
              title={UI_TEXT.SAVE_PROFILE}
              icon={Save}
              onPress={() => handleSubmit(handleSave)()}
              disabled={!isDirty || updateProfileMutation.isPending}
              loading={updateProfileMutation.isPending}
              style={authFormStyles.submitButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

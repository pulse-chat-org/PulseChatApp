import React from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { LogIn } from 'lucide-react-native';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { AUTH_FORM, FORM_MODE } from '../constants/forms';
import { UI_TEXT } from '../constants/uiText';
import { useLoginMutation } from '../hooks/mutations/useAuthMutations';
import { colors } from '../theme';
import type { AuthFormValues } from '../types/form';
import AppButton from './AppButton';
import { authFormStyles as styles } from '../constants/styles/authFormStyles';

type LoginFormProps = {
  onAuthSuccess?: () => void;
  lastUsername?: string;
};

export default function LoginForm({
  onAuthSuccess,
  lastUsername,
}: LoginFormProps) {
  const mutation = useLoginMutation();
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<AuthFormValues>({
    defaultValues: { username: lastUsername ?? '', password: '' },
    mode: FORM_MODE.ON_CHANGE,
  });

  const onSubmit = async (data: AuthFormValues) => {
    const username = data.username.trim();
    try {
      await mutation.mutateAsync({
        username,
        password: data.password.trim(),
      });
      onAuthSuccess?.();
    } catch (error: unknown) {
      Alert.alert(
        ALERT_MESSAGES.AUTHENTICATION_ERROR.title,
        error instanceof Error
          ? error.message
          : ALERT_MESSAGES.AUTHENTICATION_ERROR.message,
      );
    }
  };

  return (
    <View style={styles.form}>
      <Controller
        control={control}
        name="username"
        rules={{
          required: AUTH_FORM.USERNAME.REQUIRED,
          minLength: {
            value: AUTH_FORM.USERNAME.MIN_LENGTH,
            message: AUTH_FORM.USERNAME.TOO_SHORT,
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            accessibilityLabel={AUTH_FORM.USERNAME.LABEL}
            autoCapitalize="none"
            autoComplete="username"
            autoCorrect={false}
            placeholder={AUTH_FORM.USERNAME.LABEL}
            placeholderTextColor={colors.textMuted}
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            style={styles.input}
          />
        )}
      />
      {errors.username && (
        <Text style={styles.errorText}>{errors.username.message}</Text>
      )}
      <Controller
        control={control}
        name="password"
        rules={{
          required: AUTH_FORM.PASSWORD.REQUIRED,
          minLength: {
            value: AUTH_FORM.PASSWORD.MIN_LENGTH,
            message: AUTH_FORM.PASSWORD.TOO_SHORT,
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            accessibilityLabel={AUTH_FORM.PASSWORD.LABEL}
            autoCapitalize="none"
            autoComplete="current-password"
            placeholder={AUTH_FORM.PASSWORD.LABEL}
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            style={styles.input}
          />
        )}
      />
      {errors.password && (
        <Text style={styles.errorText}>{errors.password.message}</Text>
      )}
      <AppButton
        title={UI_TEXT.LOGIN}
        icon={LogIn}
        style={styles.submitButton}
        onPress={() => handleSubmit(onSubmit)()}
        disabled={mutation.isPending || !isValid}
        loading={mutation.isPending}
      />
    </View>
  );
}

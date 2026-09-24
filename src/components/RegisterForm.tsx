import React from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { UserPlus } from 'lucide-react-native';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { AUTH_FORM, FORM_MODE } from '../constants/forms';
import { UI_TEXT } from '../constants/uiText';
import { useRegisterMutation } from '../hooks/mutations/useAuthMutations';
import { colors } from '../theme';
import type { AuthFormValues } from '../types/form';
import AppButton from './AppButton';
import { authFormStyles as styles } from '../constants/styles/authFormStyles';

type RegisterFormProps = { onAuthSuccess?: () => void };

export default function RegisterForm({ onAuthSuccess }: RegisterFormProps) {
  const mutation = useRegisterMutation();
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<AuthFormValues>({
    defaultValues: {
      email: '',
      username: '',
      password: '',
      firstName: '',
      lastName: '',
    },
    mode: FORM_MODE.ON_CHANGE,
  });

  const onSubmit = async (data: AuthFormValues) => {
    const request = {
      email: data.email.trim(),
      username: data.username.trim(),
      password: data.password.trim(),
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
    };
    try {
      await mutation.mutateAsync(request);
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

  const fields = [
    {
      name: 'email' as const,
      label: AUTH_FORM.EMAIL.LABEL,
      rules: {
        required: AUTH_FORM.EMAIL.REQUIRED,
        pattern: {
          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          message: AUTH_FORM.EMAIL.INVALID,
        },
      },
      autoComplete: 'email' as const,
    },
    {
      name: 'firstName' as const,
      label: AUTH_FORM.FIRST_NAME.LABEL,
      rules: { required: AUTH_FORM.FIRST_NAME.REQUIRED },
      autoComplete: 'given-name' as const,
    },
    {
      name: 'lastName' as const,
      label: AUTH_FORM.LAST_NAME.LABEL,
      rules: { required: AUTH_FORM.LAST_NAME.REQUIRED },
      autoComplete: 'family-name' as const,
    },
    {
      name: 'username' as const,
      label: AUTH_FORM.USERNAME.LABEL,
      rules: {
        required: AUTH_FORM.USERNAME.REQUIRED,
        minLength: {
          value: AUTH_FORM.USERNAME.MIN_LENGTH,
          message: AUTH_FORM.USERNAME.TOO_SHORT,
        },
      },
      autoComplete: 'username-new' as const,
    },
    {
      name: 'password' as const,
      label: AUTH_FORM.PASSWORD.LABEL,
      rules: {
        required: AUTH_FORM.PASSWORD.REQUIRED,
        minLength: {
          value: AUTH_FORM.PASSWORD.MIN_LENGTH,
          message: AUTH_FORM.PASSWORD.TOO_SHORT,
        },
      },
      autoComplete: 'new-password' as const,
    },
  ];

  return (
    <View style={styles.form}>
      {fields.map(field => (
        <React.Fragment key={field.name}>
          <Controller
            control={control}
            name={field.name}
            rules={field.rules}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                accessibilityLabel={field.label}
                autoCapitalize="none"
                autoComplete={field.autoComplete}
                autoCorrect={false}
                keyboardType={
                  field.name === 'email' ? 'email-address' : 'default'
                }
                placeholder={field.label}
                placeholderTextColor={colors.textMuted}
                secureTextEntry={field.name === 'password'}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                style={styles.input}
              />
            )}
          />
          {errors[field.name] && (
            <Text style={styles.errorText}>{errors[field.name]?.message}</Text>
          )}
        </React.Fragment>
      ))}
      <AppButton
        title={UI_TEXT.REGISTER}
        icon={UserPlus}
        style={styles.submitButton}
        onPress={() => handleSubmit(onSubmit)()}
        disabled={mutation.isPending || !isValid}
        loading={mutation.isPending}
      />
    </View>
  );
}

import React from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import {
  useLoginMutation,
  useRegisterMutation,
} from '../hooks/mutations/useAuthMutations';
import { RootStackParamList } from '../navigations';
import { SCREENS } from '../navigations/constants';
import type { AuthFormValues } from '../types/form';
import { colors } from '../theme';
import AppButton from './AppButton';

type Props = {
  mode: 'login' | 'register';
  onAuthSuccess?: () => void;
};

export default function AuthForm({ mode, onAuthSuccess }: Props) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();
  const mutation = mode === 'login' ? loginMutation : registerMutation;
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
    mode: 'onChange',
  });

  const onSubmit = async (data: AuthFormValues) => {
    const email = data.email.trim();
    const username = data.username.trim();
    const password = data.password.trim();
    const firstName = data.firstName.trim();
    const lastName = data.lastName.trim();

    try {
      if (mode === 'register') {
        await registerMutation.mutateAsync({
          email,
          username,
          password,
          firstName,
          lastName,
        });
      } else {
        await loginMutation.mutateAsync({ username, password });
      }
      onAuthSuccess?.();
      navigation.reset({ index: 0, routes: [{ name: SCREENS.DASHBOARD_SCREEN }] });
    } catch (error: unknown) {
      const message = error instanceof Error
        ? error.message
        : ALERT_MESSAGES.AUTHENTICATION_ERROR.message;
      Alert.alert(ALERT_MESSAGES.AUTHENTICATION_ERROR.title, message);
    }
  };

  return (
    <View style={styles.form}>
      {mode === 'register' && (
        <>
          <Controller
            control={control}
            name="email"
            rules={{
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Invalid email address',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                accessibilityLabel="Email"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="Email"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                style={styles.input}
              />
            )}
          />
          {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}

          <Controller
            control={control}
            name="firstName"
            rules={{ required: 'First name is required' }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                accessibilityLabel="First name"
                autoComplete="given-name"
                placeholder="First name"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                style={styles.input}
              />
            )}
          />
          {errors.firstName && <Text style={styles.errorText}>{errors.firstName.message}</Text>}

          <Controller
            control={control}
            name="lastName"
            rules={{ required: 'Last name is required' }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                accessibilityLabel="Last name"
                autoComplete="family-name"
                placeholder="Last name"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                style={styles.input}
              />
            )}
          />
          {errors.lastName && <Text style={styles.errorText}>{errors.lastName.message}</Text>}
        </>
      )}

      <Controller
        control={control}
        name="username"
        rules={{
          required: 'Username is required',
          minLength: {
            value: 3,
            message: 'Username must be at least 3 characters',
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            accessibilityLabel="Username"
            autoCapitalize="none"
            autoComplete="username"
            autoCorrect={false}
            placeholder="Username"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            style={styles.input}
          />
        )}
      />
      {errors.username && <Text style={styles.errorText}>{errors.username.message}</Text>}

      <Controller
        control={control}
        name="password"
        rules={{
          required: 'Password is required',
          minLength: {
            value: 6,
            message: 'Password must be at least 6 characters',
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            accessibilityLabel="Password"
            autoCapitalize="none"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            placeholder="Password"
            secureTextEntry
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            style={styles.input}
          />
        )}
      />
      {errors.password && <Text style={styles.errorText}>{errors.password.message}</Text>}

      <AppButton
        title={mode === 'login' ? 'Login' : 'Register'}
        style={styles.submitButton}
        onPress={() => handleSubmit(onSubmit)()}
        disabled={mutation.isPending || !isValid}
        loading={mutation.isPending}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    width: '100%',
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: -6,
    marginBottom: 10,
  },
  submitButton: {
    marginTop: 8,
  },
});

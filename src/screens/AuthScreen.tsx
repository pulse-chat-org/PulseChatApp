import React from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { SCREENS } from '../navigations/constants';
import { useForm, Controller } from 'react-hook-form';
import { RootStackParamList } from '../navigations';
import type { AuthFormValues } from '../types/form';
import ScreenContainer from '../components/ScreenContainer';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import {
  useLoginMutation,
  useRegisterMutation,
} from '../hooks/mutations/useAuthMutations';

const AuthScreen = ({ onAuthSuccess }: { onAuthSuccess?: () => void }) => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [mode, setMode] = React.useState<'login' | 'register'>('register');
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();
  const loading = loginMutation.isPending || registerMutation.isPending;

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
    const normalizedEmail = data.email.trim();
    const normalizedUsername = data.username.trim();
    const normalizedPassword = data.password.trim();
    const normalizedFirstName = data.firstName.trim();
    const normalizedLastName = data.lastName.trim();

    if (mode === 'register') {
      if (
        !normalizedEmail ||
        !normalizedUsername ||
        !normalizedPassword ||
        !normalizedFirstName ||
        !normalizedLastName
      ) {
        Alert.alert(
          ALERT_MESSAGES.REQUIRED_REGISTRATION_FIELDS.title,
          ALERT_MESSAGES.REQUIRED_REGISTRATION_FIELDS.message,
        );
        return;
      }
    } else {
      if (!normalizedUsername || !normalizedPassword) {
        Alert.alert(
          ALERT_MESSAGES.REQUIRED_LOGIN_FIELDS.title,
          ALERT_MESSAGES.REQUIRED_LOGIN_FIELDS.message,
        );
        return;
      }
    }

    try {
      if (mode === 'register') {
        await registerMutation.mutateAsync({
          email: normalizedEmail,
          password: normalizedPassword,
          username: normalizedUsername,
          firstName: normalizedFirstName,
          lastName: normalizedLastName,
        });
      } else {
        await loginMutation.mutateAsync({
          username: normalizedUsername,
          password: normalizedPassword,
        });
      }

      onAuthSuccess?.();
      navigation.reset({
        index: 0,
        routes: [{ name: SCREENS.DASHBOARD_SCREEN }],
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : ALERT_MESSAGES.AUTHENTICATION_ERROR.message;
      Alert.alert(ALERT_MESSAGES.AUTHENTICATION_ERROR.title, message);
    }
  };

  return (
    <ScreenContainer
      title={mode === 'register' ? 'Create account' : 'Login'}
      isBlockedBack
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.card}>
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
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    placeholder="Email"
                    value={value}
                    onChangeText={onChange}
                    style={styles.input}
                  />
                )}
              />
              {errors.email && (
                <Text style={styles.errorText}>{errors.email.message}</Text>
              )}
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
            render={({ field: { onChange, value } }) => (
              <TextInput
                placeholder="Username"
                value={value}
                onChangeText={onChange}
                style={styles.input}
                autoCapitalize="none"
                autoCorrect={false}
              />
            )}
          />
          {errors.username && (
            <Text style={styles.errorText}>{errors.username.message}</Text>
          )}

          {mode === 'register' && (
            <>
              <Controller
                control={control}
                name="firstName"
                rules={
                  mode === 'register'
                    ? { required: 'First name is required' }
                    : undefined
                }
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    placeholder="First name"
                    value={value}
                    onChangeText={onChange}
                    style={styles.input}
                  />
                )}
              />
              {errors.firstName && (
                <Text style={styles.errorText}>{errors.firstName.message}</Text>
              )}

              <Controller
                control={control}
                name="lastName"
                rules={
                  mode === 'register'
                    ? { required: 'Last name is required' }
                    : undefined
                }
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    placeholder="Last name"
                    value={value}
                    onChangeText={onChange}
                    style={styles.input}
                  />
                )}
              />
              {errors.lastName && (
                <Text style={styles.errorText}>{errors.lastName.message}</Text>
              )}
            </>
          )}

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
            render={({ field: { onChange, value } }) => (
              <TextInput
                placeholder="Password"
                value={value}
                onChangeText={onChange}
                secureTextEntry
                style={styles.input}
              />
            )}
          />
          {errors.password && (
            <Text style={styles.errorText}>{errors.password.message}</Text>
          )}

          <Pressable
            style={[
              styles.primaryButton,
              (loading || !isValid) && styles.primaryButtonDisabled,
            ]}
            onPress={() => handleSubmit(onSubmit)()}
            disabled={loading || !isValid}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>
                {mode === 'register' ? 'Register' : 'Login'}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => setMode(mode === 'register' ? 'login' : 'register')}
          >
            <Text style={styles.switchText}>
              {mode === 'register'
                ? 'Already have an account? Login'
                : 'Need an account? Register'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 16,
    color: '#111827',
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  switchText: {
    marginTop: 16,
    textAlign: 'center',
    color: '#2563eb',
    fontSize: 14,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12,
    marginBottom: 8,
  },
});

export default AuthScreen;

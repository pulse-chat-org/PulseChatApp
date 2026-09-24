import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import AuthForm from '../components/AuthForm';
import ScreenContainer from '../components/ScreenContainer';
import { colors } from '../theme';

export default function LoginScreen({ onAuthSuccess }: { onAuthSuccess?: () => void }) {
  return (
    <ScreenContainer title="" isBlockedBack={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.heading}>Login</Text>
          <AuthForm mode="login" onAuthSuccess={onAuthSuccess} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  heading: {
    marginBottom: 24,
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
  },
});

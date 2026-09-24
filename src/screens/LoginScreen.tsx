import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  ActivityIndicator,
} from 'react-native';
import LoginForm from '../components/LoginForm';
import ScreenContainer from '../components/ScreenContainer';
import { UI_TEXT } from '../constants/uiText';
import { PLATFORMS } from '../constants/platform';
import { authScreenStyles as styles } from '../constants/styles/authScreenStyles';
import { useLastUsername } from '../hooks/useLastUsername';

export default function LoginScreen({
  onAuthSuccess,
}: {
  onAuthSuccess?: () => void;
}) {
  const { lastUsername, loading } = useLastUsername();

  if (loading) return <ActivityIndicator />;

  return (
    <ScreenContainer title="" isBlockedBack={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === PLATFORMS.IOS ? 'padding' : undefined}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.heading}>{UI_TEXT.LOGIN}</Text>
          <LoginForm
            onAuthSuccess={onAuthSuccess}
            lastUsername={lastUsername}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

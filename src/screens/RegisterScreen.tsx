import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import RegisterForm from '../components/RegisterForm';
import ScreenContainer from '../components/ScreenContainer';
import { UI_TEXT } from '../constants/uiText';
import { PLATFORMS } from '../constants/platform';
import { authScreenStyles as styles } from '../constants/styles/authScreenStyles';

export default function RegisterScreen({
  onAuthSuccess,
}: {
  onAuthSuccess?: () => void;
}) {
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
          <Text style={styles.heading}>{UI_TEXT.REGISTER}</Text>
          <RegisterForm onAuthSuccess={onAuthSuccess} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

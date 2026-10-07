import React from 'react';
import { ScrollView, Text, ActivityIndicator } from 'react-native';
import LoginForm from '../components/LoginForm';
import ScreenContainer from '../components/ScreenContainer';
import { UI_TEXT } from '../constants/uiText';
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
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>{UI_TEXT.LOGIN}</Text>
        <LoginForm onAuthSuccess={onAuthSuccess} lastUsername={lastUsername} />
      </ScrollView>
    </ScreenContainer>
  );
}

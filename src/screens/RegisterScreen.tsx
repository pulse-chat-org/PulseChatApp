import React from 'react';
import { ScrollView, Text } from 'react-native';
import RegisterForm from '../components/RegisterForm';
import ScreenContainer from '../components/ScreenContainer';
import { UI_TEXT } from '../constants/uiText';
import { authScreenStyles as styles } from '../constants/styles/authScreenStyles';

export default function RegisterScreen({
  onAuthSuccess,
}: {
  onAuthSuccess?: () => void;
}) {
  return (
    <ScreenContainer title="" isBlockedBack={false}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>{UI_TEXT.REGISTER}</Text>
        <RegisterForm onAuthSuccess={onAuthSuccess} />
      </ScrollView>
    </ScreenContainer>
  );
}

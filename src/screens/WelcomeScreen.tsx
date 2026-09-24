import React from 'react';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { Image, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import { RootStackParamList } from '../navigations';
import { SCREENS } from '../constants/navigation';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { fullScreenImageStyles } from '../constants/styles/fullScreenImageStyles';
import { LogIn, UserPlus } from 'lucide-react-native';

const welcomeBackground = require('../assets/bg-welcome.png');
const appLogo = require('../assets/logo-name.png');

export default function WelcomeScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <View style={fullScreenImageStyles.background}>
      <Image
        source={welcomeBackground}
        resizeMode="cover"
        style={fullScreenImageStyles.image}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <SafeAreaView
        style={fullScreenImageStyles.container}
        edges={['top', 'bottom']}
      >
        <View style={styles.content}>
          <Image
            source={appLogo}
            resizeMode="contain"
            style={styles.logo}
            accessibilityLabel={ACCESSIBILITY_LABELS.APP_LOGO}
          />
          <View style={styles.actions}>
            <AppButton
              title={UI_TEXT.REGISTER}
              icon={UserPlus}
              variant="secondary"
              onPress={() => navigation.navigate(SCREENS.REGISTER_SCREEN)}
            />
            <AppButton
              title={UI_TEXT.LOGIN}
              icon={LogIn}
              onPress={() => navigation.navigate(SCREENS.LOGIN_SCREEN)}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 72,
    paddingBottom: 32,
  },
  logo: {
    width: 180,
    height: 180,
  },
  actions: {
    width: '100%',
    gap: 12,
  },
});

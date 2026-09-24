import React from 'react';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { Image, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import { RootStackParamList } from '../navigations';
import { SCREENS } from '../navigations/constants';

const welcomeBackground = require('../assets/bg-welcome.png');
const appLogo = require('../assets/logo-name.png');

export default function WelcomeScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <View style={styles.background}>
      <Image
        source={welcomeBackground}
        resizeMode="cover"
        style={styles.backgroundImage}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.content}>
          <Image
            source={appLogo}
            resizeMode="contain"
            style={styles.logo}
            accessibilityLabel="Pulse Chat logo"
          />
          <View style={styles.actions}>
            <AppButton
              title="Register"
              variant="secondary"
              onPress={() => navigation.navigate(SCREENS.REGISTER_SCREEN)}
            />
            <AppButton
              title="Login"
              onPress={() => navigation.navigate(SCREENS.LOGIN_SCREEN)}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
  },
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

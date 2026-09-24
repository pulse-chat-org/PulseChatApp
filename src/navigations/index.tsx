import React from 'react';
import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ChatScreen from '../screens/ChatScreen';
import { SCREENS } from './constants';
import type { SessionUser } from '../types/form';
import type { ContactResponse, ConversationResponse } from '../types/response';

export type RootStackParamList = {
  [SCREENS.WELCOME_SCREEN]: undefined;
  [SCREENS.LOGIN_SCREEN]: undefined;
  [SCREENS.REGISTER_SCREEN]: undefined;
  [SCREENS.DASHBOARD_SCREEN]: undefined;
  [SCREENS.CHAT_SCREEN]: {
    contact?: ContactResponse;
    conversation?: ConversationResponse;
    conversationId?: string;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

type Props = {
  user: SessionUser | null;
  onAuthSuccess?: () => void;
  onLogout?: () => void;
};

export default function Navigation({ user, onAuthSuccess, onLogout }: Props) {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator initialRouteName={user ? SCREENS.DASHBOARD_SCREEN : SCREENS.WELCOME_SCREEN} screenOptions={{ headerShown: false }}>
        <Stack.Screen name={SCREENS.WELCOME_SCREEN} component={WelcomeScreen} />
        <Stack.Screen name={SCREENS.LOGIN_SCREEN}>
          {() => <LoginScreen onAuthSuccess={onAuthSuccess} />}
        </Stack.Screen>
        <Stack.Screen name={SCREENS.REGISTER_SCREEN}>
          {() => <RegisterScreen onAuthSuccess={onAuthSuccess} />}
        </Stack.Screen>
        <Stack.Screen name={SCREENS.DASHBOARD_SCREEN}>
          {() => <DashboardScreen onLogout={onLogout} />}
        </Stack.Screen>
        <Stack.Screen name={SCREENS.CHAT_SCREEN}>
          {(props) => <ChatScreen {...props} onLogout={onLogout} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

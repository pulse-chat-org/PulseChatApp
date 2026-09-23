import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthScreen from '../screens/AuthScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ChatScreen from '../screens/ChatScreen';
import { SCREENS } from './constants';
import type { SessionUser } from '../types/form';
import type { ContactResponse, ConversationResponse } from '../types/response';

export type RootStackParamList = {
  [SCREENS.AUTH_SCREEN]: undefined;
  [SCREENS.DASHBOARD_SCREEN]: undefined;
  [SCREENS.CHAT_SCREEN]: { contact?: ContactResponse; conversation?: ConversationResponse };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

type Props = {
  user: SessionUser | null;
  onAuthSuccess?: () => void;
  onLogout?: () => void;
};

export default function Navigation({ user, onAuthSuccess, onLogout }: Props) {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={user ? SCREENS.DASHBOARD_SCREEN : SCREENS.AUTH_SCREEN} screenOptions={{ headerShown: false }}>
        <Stack.Screen name={SCREENS.AUTH_SCREEN}>
          {() => <AuthScreen onAuthSuccess={onAuthSuccess} />}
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

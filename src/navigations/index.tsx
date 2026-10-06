import React from 'react';
import {
  createNavigationContainerRef,
  type LinkingOptions,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ChatScreen from '../screens/ChatScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import CurrentUserProfileScreen from '../screens/CurrentUserProfileScreen';
import EditUserProfileScreen from '../screens/EditUserProfileScreen';
import { DEEP_LINKS, SCREENS } from '../constants/navigation';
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
  [SCREENS.USER_PROFILE_SCREEN]: {
    userId: string;
  };
  [SCREENS.CURRENT_USER_PROFILE_SCREEN]: undefined;
  [SCREENS.EDIT_USER_PROFILE_SCREEN]: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const AUTHENTICATED_LINKING: LinkingOptions<RootStackParamList> = {
  prefixes: [DEEP_LINKS.PREFIX],
  config: {
    screens: {
      [SCREENS.CHAT_SCREEN]: DEEP_LINKS.CONVERSATION_PATH,
    },
  },
};

type NavigationProps = {
  user: SessionUser | null;
  onAuthSuccess?: () => void;
};

export default function Navigation({ user, onAuthSuccess }: NavigationProps) {
  return (
    <NavigationContainer
      ref={navigationRef}
      linking={user ? AUTHENTICATED_LINKING : undefined}
    >
      <Stack.Navigator
        key={user ? 'authenticated' : 'unauthenticated'}
        initialRouteName={
          user ? SCREENS.DASHBOARD_SCREEN : SCREENS.WELCOME_SCREEN
        }
        screenOptions={{ headerShown: false }}
      >
        {user ? (
          <>
            <Stack.Screen name={SCREENS.DASHBOARD_SCREEN}>
              {() => <DashboardScreen />}
            </Stack.Screen>
            <Stack.Screen name={SCREENS.CHAT_SCREEN}>
              {props => <ChatScreen {...props} />}
            </Stack.Screen>
            <Stack.Screen
              name={SCREENS.USER_PROFILE_SCREEN}
              component={UserProfileScreen}
            />
            <Stack.Screen
              name={SCREENS.CURRENT_USER_PROFILE_SCREEN}
              component={CurrentUserProfileScreen}
            />
            <Stack.Screen
              name={SCREENS.EDIT_USER_PROFILE_SCREEN}
              component={EditUserProfileScreen}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name={SCREENS.WELCOME_SCREEN}
              component={WelcomeScreen}
            />
            <Stack.Screen name={SCREENS.LOGIN_SCREEN}>
              {() => <LoginScreen onAuthSuccess={onAuthSuccess} />}
            </Stack.Screen>
            <Stack.Screen name={SCREENS.REGISTER_SCREEN}>
              {() => <RegisterScreen onAuthSuccess={onAuthSuccess} />}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

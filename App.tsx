/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect, useRef } from 'react';
import { StatusBar, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  clearExpiredSession,
  hasExpiredSessionMarker,
  restoreSession,
} from './src/security';
import Navigation from './src/navigations';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { colors } from './src/theme';
import FirebaseMessagingLifecycle from './src/components/FirebaseMessagingLifecycle';
import UserProfileLifecycle from './src/components/UserProfileLifecycle';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { subscribeToSessionExpired } from './src/services/sessionExpiry';
import { ALERT_MESSAGES } from './src/constants/alertMessage';
import { Provider } from 'react-redux';
import { store } from './src/store';
import { authenticated, guestSession } from './src/store/authSlice';
import { useAppDispatch, useAppSelector } from './src/store/hooks';
import { AUTH_LOGS, AUTH_STATUS, LOGOUT_REASON } from './src/constants/auth';
import { REACT_QUERY_CONFIG } from './src/constants/reactQuery';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: REACT_QUERY_CONFIG.RETRY_COUNT,
      staleTime: REACT_QUERY_CONFIG.STALE_TIME_MS,
      refetchOnMount: REACT_QUERY_CONFIG.REFETCH_ON_MOUNT,
      refetchOnReconnect: REACT_QUERY_CONFIG.REFETCH_ON_RECONNECT,
      refetchOnWindowFocus: REACT_QUERY_CONFIG.REFETCH_ON_WINDOW_FOCUS,
    },
  },
});

function AppContent() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(state => state.auth.status);
  const user = useAppSelector(state => state.auth.user);
  const sessionExpiredHandledRef = useRef(false);

  useEffect(
    () =>
      subscribeToSessionExpired(async () => {
        if (sessionExpiredHandledRef.current) return;
        sessionExpiredHandledRef.current = true;

        await clearExpiredSession();
        queryClient.clear();
        dispatch(guestSession(LOGOUT_REASON.EXPIRED));
        Alert.alert(
          ALERT_MESSAGES.SESSION_EXPIRED.title,
          ALERT_MESSAGES.SESSION_EXPIRED.message,
        );
      }),
    [dispatch],
  );

  useEffect(() => {
    const restoreAuthenticatedSession = async () => {
      const restored = await restoreSession();
      if (restored?.idToken) {
        dispatch(authenticated({ loggedIn: true }));
        return;
      }

      const expired = await hasExpiredSessionMarker();
      dispatch(guestSession(expired ? LOGOUT_REASON.EXPIRED : null));
    };

    restoreAuthenticatedSession().catch(error => {
      console.warn(AUTH_LOGS.SESSION_RESTORE_FAILED, error);
      dispatch(guestSession(null));
    });
  }, [dispatch]);

  if (status === AUTH_STATUS.HYDRATING) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <StatusBar barStyle="dark-content" />
          <SafeAreaView
            style={styles.loadingContainer}
            edges={['top', 'bottom']}
          >
            <ActivityIndicator size="large" color={colors.primary} />
          </SafeAreaView>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <QueryClientProvider client={queryClient}>
          <BottomSheetModalProvider>
            <FirebaseMessagingLifecycle enabled={Boolean(user)} />
            <UserProfileLifecycle enabled={Boolean(user)} />
            <Navigation
              user={user}
              onAuthSuccess={() => {
                sessionExpiredHandledRef.current = false;
                dispatch(authenticated({ loggedIn: true }));
              }}
            />
          </BottomSheetModalProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});

export default App;

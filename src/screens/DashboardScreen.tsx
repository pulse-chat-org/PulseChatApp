import React, { useCallback, useEffect } from 'react';
import { StyleSheet, Text, Pressable, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import ContactList from '../components/ContactList';
import ScreenContainer from '../components/ScreenContainer';
import { getContacts } from '../api/contacts';
import { queryKeys } from '../constants/queryKeys';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { useLogoutMutation } from '../hooks/mutations/useAuthMutations';
import { SCREENS } from '../navigations/constants';
import { RootStackParamList } from '../navigations';
import type { ContactResponse } from '../types/response';

export default function DashboardScreen({
  onLogout,
}: {
  onLogout?: () => void;
}) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const logoutMutation = useLogoutMutation();
  const contactsQuery = useQuery({
    queryKey: queryKeys.contacts,
    queryFn: getContacts,
  });
  const contacts = contactsQuery.data ?? [];

  useEffect(() => {
    if (contactsQuery.isError) {
      Alert.alert(
        ALERT_MESSAGES.CONTACTS_LOAD_ERROR.title,
        ALERT_MESSAGES.CONTACTS_LOAD_ERROR.message,
      );
      console.error('Fetch contacts error:', contactsQuery.error);
      navigation.reset({ index: 0, routes: [{ name: SCREENS.AUTH_SCREEN }] });
    }
  }, [contactsQuery.error, contactsQuery.isError, navigation]);

  const onRefresh = useCallback(async () => {
    await contactsQuery.refetch();
  }, [contactsQuery]);

  const handleContactPress = useCallback(
    (contact: ContactResponse) => {
      navigation.navigate(SCREENS.CHAT_SCREEN, { contact });
    },
    [navigation],
  );

  const handleLogout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
      Alert.alert(
        ALERT_MESSAGES.LOGOUT_SUCCESS.title,
        ALERT_MESSAGES.LOGOUT_SUCCESS.message,
      );
      onLogout?.();
      navigation.reset({ index: 0, routes: [{ name: SCREENS.AUTH_SCREEN }] });
    } catch {
      Alert.alert(
        ALERT_MESSAGES.LOGOUT_ERROR.title,
        ALERT_MESSAGES.LOGOUT_ERROR.message,
      );
    }
  }, [logoutMutation, navigation, onLogout]);

  return (
    <ScreenContainer
      title="Contacts"
      isBlockedBack
      headerRight={
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      }
    >
      <ContactList
        contacts={contacts}
        loading={contactsQuery.isPending}
        onContactPress={handleContactPress}
        onRefresh={onRefresh}
        refreshing={contactsQuery.isRefetching && !contactsQuery.isPending}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  logoutButton: {
    backgroundColor: '#ef4444',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

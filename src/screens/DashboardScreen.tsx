import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, Pressable, Alert, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import ContactList from '../components/ContactList';
import ConversationList from '../components/ConversationList';
import ScreenContainer from '../components/ScreenContainer';
import { getContacts } from '../api/contacts';
import { getConversations, getOrCreateDirectConversation } from '../api/conversations';
import { queryKeys } from '../constants/queryKeys';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { useLogoutMutation } from '../hooks/mutations/useAuthMutations';
import { SCREENS } from '../navigations/constants';
import { RootStackParamList } from '../navigations';
import type { ContactResponse, ConversationResponse } from '../types/response';

export default function DashboardScreen({
  onLogout,
}: {
  onLogout?: () => void;
}) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const logoutMutation = useLogoutMutation();
  const [activeView, setActiveView] = useState<'chats' | 'contacts'>('chats');
  const contactsQuery = useQuery({
    queryKey: queryKeys.contacts,
    queryFn: getContacts,
  });
  const contacts = contactsQuery.data ?? [];
  const conversationsQuery = useQuery({
    queryKey: queryKeys.conversations,
    queryFn: getConversations,
  });
  const openConversationMutation = useMutation({
    mutationFn: (contactId: string) => getOrCreateDirectConversation(contactId),
    onSuccess: conversation => {
      queryClient.setQueryData<ConversationResponse[]>(queryKeys.conversations, current => {
        const conversations = current ?? [];
        return [conversation, ...conversations.filter(item => item.id !== conversation.id)];
      });
    },
  });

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
    async (contact: ContactResponse) => {
      try {
        const conversation = await openConversationMutation.mutateAsync(contact.id);
        navigation.navigate(SCREENS.CHAT_SCREEN, { contact, conversation });
      } catch {
        Alert.alert(ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.title, ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.message);
      }
    },
    [navigation, openConversationMutation],
  );

  const handleConversationPress = useCallback((conversation: ConversationResponse) => {
    navigation.navigate(SCREENS.CHAT_SCREEN, { conversation });
  }, [navigation]);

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
      title="Messages"
      isBlockedBack
      headerRight={
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      }
    >
      <View style={styles.tabs}>
        <Pressable style={[styles.tab, activeView === 'chats' && styles.activeTab]} onPress={() => setActiveView('chats')}><Text style={[styles.tabText, activeView === 'chats' && styles.activeTabText]}>Chats</Text></Pressable>
        <Pressable style={[styles.tab, activeView === 'contacts' && styles.activeTab]} onPress={() => setActiveView('contacts')}><Text style={[styles.tabText, activeView === 'contacts' && styles.activeTabText]}>Contacts</Text></Pressable>
      </View>
      {activeView === 'chats' ? (
        <ConversationList
          conversations={conversationsQuery.data ?? []}
          loading={conversationsQuery.isPending}
          refreshing={conversationsQuery.isRefetching && !conversationsQuery.isPending}
          onRefresh={() => conversationsQuery.refetch()}
          onPress={handleConversationPress}
        />
      ) : (
        <ContactList
          contacts={contacts}
          loading={contactsQuery.isPending}
          onContactPress={handleContactPress}
          onRefresh={onRefresh}
          refreshing={contactsQuery.isRefetching && !contactsQuery.isPending}
        />
      )}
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
  tabs: {
    flexDirection: 'row',
    padding: 4,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#fff',
  },
  tabText: {
    color: '#6b7280',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#111827',
  },
});

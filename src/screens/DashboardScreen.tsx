import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, Pressable, Alert, View } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import ContactList from '../components/ContactList';
import ConversationList from '../components/ConversationList';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { SCREENS } from '../constants/navigation';
import { RootStackParamList } from '../navigations';
import type { ContactResponse, ConversationResponse } from '../types/response';
import { colors } from '../theme';
import { DASHBOARD_VIEWS, UI_TEXT } from '../constants/uiText';
import { MoreVertical } from 'lucide-react-native';
import { ACCESSIBILITY_LABELS } from '../constants/uiText';
import { useContactsQuery } from '../hooks/queries/useContactQueries';
import { useConversationsQuery } from '../hooks/queries/useConversationQueries';
import { useOpenConversationMutation } from '../hooks/mutations/useConversationMutations';
import { isSessionExpiredError } from '../api/errors';

export default function DashboardScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [activeView, setActiveView] = useState<
    (typeof DASHBOARD_VIEWS)[keyof typeof DASHBOARD_VIEWS]
  >(DASHBOARD_VIEWS.CHATS);
  const [contactsRefreshing, setContactsRefreshing] = useState(false);
  const [conversationsRefreshing, setConversationsRefreshing] = useState(false);
  const contactsQuery = useContactsQuery();
  const contacts = contactsQuery.data ?? [];
  const conversationsQuery = useConversationsQuery();
  const openConversationMutation = useOpenConversationMutation();

  useEffect(() => {
    if (contactsQuery.isError && !isSessionExpiredError(contactsQuery.error)) {
      Alert.alert(
        ALERT_MESSAGES.CONTACTS_LOAD_ERROR.title,
        ALERT_MESSAGES.CONTACTS_LOAD_ERROR.message,
      );
      console.error('Fetch contacts error:', contactsQuery.error);
    }
  }, [contactsQuery.error, contactsQuery.isError]);

  const onContactsRefresh = useCallback(async () => {
    setContactsRefreshing(true);
    try {
      await contactsQuery.refetch();
    } finally {
      setContactsRefreshing(false);
    }
  }, [contactsQuery]);

  const onConversationsRefresh = useCallback(async () => {
    setConversationsRefreshing(true);
    try {
      await conversationsQuery.refetch();
    } finally {
      setConversationsRefreshing(false);
    }
  }, [conversationsQuery]);

  const handleContactPress = useCallback(
    async (contact: ContactResponse) => {
      try {
        const conversation = await openConversationMutation.mutateAsync(
          contact.id,
        );
        navigation.navigate(SCREENS.CHAT_SCREEN, { contact, conversation });
      } catch (error) {
        if (isSessionExpiredError(error)) return;
        Alert.alert(
          ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.title,
          ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.message,
        );
      }
    },
    [navigation, openConversationMutation],
  );

  const handleConversationPress = useCallback(
    (conversation: ConversationResponse) => {
      navigation.navigate(SCREENS.CHAT_SCREEN, { conversation });
    },
    [navigation],
  );

  const handleOpenCurrentUserProfile = useCallback(() => {
    navigation.navigate(SCREENS.CURRENT_USER_PROFILE_SCREEN);
  }, [navigation]);

  return (
    <ScreenContainer
      title={UI_TEXT.MESSAGES}
      isBlockedBack
      headerRight={
        <AppButton
          title=""
          icon={MoreVertical}
          variant="ghost"
          compact
          accessibilityLabel={ACCESSIBILITY_LABELS.VIEW_CURRENT_USER_PROFILE}
          onPress={handleOpenCurrentUserProfile}
        />
      }
    >
      <View style={styles.tabs}>
        <Pressable
          style={[
            styles.tab,
            activeView === DASHBOARD_VIEWS.CHATS && styles.activeTab,
          ]}
          onPress={() => setActiveView(DASHBOARD_VIEWS.CHATS)}
        >
          <Text
            style={[
              styles.tabText,
              activeView === DASHBOARD_VIEWS.CHATS && styles.activeTabText,
            ]}
          >
            {UI_TEXT.CHATS}
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            activeView === DASHBOARD_VIEWS.CONTACTS && styles.activeTab,
          ]}
          onPress={() => setActiveView(DASHBOARD_VIEWS.CONTACTS)}
        >
          <Text
            style={[
              styles.tabText,
              activeView === DASHBOARD_VIEWS.CONTACTS && styles.activeTabText,
            ]}
          >
            {UI_TEXT.CONTACTS}
          </Text>
        </Pressable>
      </View>
      {activeView === DASHBOARD_VIEWS.CHATS ? (
        <ConversationList
          conversations={conversationsQuery.data ?? []}
          loading={conversationsQuery.isPending}
          refreshing={conversationsRefreshing}
          onRefresh={onConversationsRefresh}
          onPress={handleConversationPress}
        />
      ) : (
        <ContactList
          contacts={contacts}
          loading={contactsQuery.isPending}
          onContactPress={handleContactPress}
          onRefresh={onContactsRefresh}
          refreshing={contactsRefreshing}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.border,
  },
  tab: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: colors.surface,
  },
  tabText: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  activeTabText: {
    color: colors.primary,
  },
});

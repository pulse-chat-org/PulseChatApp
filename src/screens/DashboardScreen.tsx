import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import uniqBy from 'lodash/uniqBy';
import { StyleSheet, Text, Alert, View } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import ContactList from '../components/ContactList';
import ConversationList from '../components/ConversationList';
import ScreenContainer from '../components/ScreenContainer';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { SCREENS } from '../constants/navigation';
import { RootStackParamList } from '../navigations';
import type { ContactResponse, ConversationResponse } from '../types/response';
import { DASHBOARD_VIEWS, UI_TEXT } from '../constants/uiText';
import {
  useContactRecommendationsQuery,
  useContactSearchQuery,
  useContactsQuery,
} from '../hooks/queries/useContactQueries';
import {
  useConversationSearchQuery,
  useConversationsQuery,
} from '../hooks/queries/useConversationQueries';
import { useOpenConversationMutation } from '../hooks/mutations/useConversationMutations';
import { isSessionExpiredError } from '../api/errors';
import {
  useAddFriendMutation,
  useUnfriendMutation,
} from '../hooks/mutations/useContactMutations';
import FriendActionsSheet from '../components/FriendActionsSheet';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import DashboardBottomNavigation from '../components/DashboardBottomNavigation';
import { colors } from '../theme';
import SearchField from '../components/SearchField';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { SEARCH_CONFIG } from '../constants/search';

export default function DashboardScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [activeView, setActiveView] = useState<
    (typeof DASHBOARD_VIEWS)[keyof typeof DASHBOARD_VIEWS]
  >(DASHBOARD_VIEWS.MESSAGES);
  const [contactsRefreshing, setContactsRefreshing] = useState(false);
  const [conversationsRefreshing, setConversationsRefreshing] = useState(false);
  const [conversationSearch, setConversationSearch] = useState('');
  const [contactSearch, setContactSearch] = useState('');
  const [selectedFriend, setSelectedFriend] = useState<ContactResponse | null>(
    null,
  );
  const friendActionsSheetRef = useRef<BottomSheetModal>(null);
  const contactsQuery = useContactsQuery(
    activeView === DASHBOARD_VIEWS.CONTACTS,
  );
  const recommendationsQuery = useContactRecommendationsQuery(
    activeView === DASHBOARD_VIEWS.CONTACTS,
  );
  const addFriendMutation = useAddFriendMutation();
  const unfriendMutation = useUnfriendMutation();
  const conversationsQuery = useConversationsQuery(
    activeView === DASHBOARD_VIEWS.MESSAGES,
  );
  const debouncedConversationSearch = useDebouncedValue(
    conversationSearch.trim(),
    SEARCH_CONFIG.DEBOUNCE_MS,
  );
  const debouncedContactSearch = useDebouncedValue(
    contactSearch.trim(),
    SEARCH_CONFIG.DEBOUNCE_MS,
  );
  const conversationSearchQuery = useConversationSearchQuery(
    debouncedConversationSearch,
    activeView === DASHBOARD_VIEWS.MESSAGES,
  );
  const contactSearchQuery = useContactSearchQuery(
    debouncedContactSearch,
    activeView === DASHBOARD_VIEWS.CONTACTS,
  );
  const isSearchingConversations = debouncedConversationSearch.length > 0;
  const isSearchingContacts = debouncedContactSearch.length > 0;
  const conversationPages = isSearchingConversations
    ? conversationSearchQuery.data?.pages
    : conversationsQuery.data?.pages;
  const contactPages = isSearchingContacts
    ? contactSearchQuery.data?.pages
    : contactsQuery.data?.pages;
  const displayedConversations = useMemo(
    () =>
      uniqBy(
        conversationPages?.flatMap(page => page.items) ?? [],
        item => item.id,
      ),
    [conversationPages],
  );
  const displayedContacts = useMemo(
    () =>
      uniqBy(contactPages?.flatMap(page => page.items) ?? [], item => item.id),
    [contactPages],
  );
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

  useEffect(() => {
    if (
      recommendationsQuery.isError &&
      !isSessionExpiredError(recommendationsQuery.error)
    ) {
      Alert.alert(
        ALERT_MESSAGES.CONTACT_RECOMMENDATIONS_LOAD_ERROR.title,
        ALERT_MESSAGES.CONTACT_RECOMMENDATIONS_LOAD_ERROR.message,
      );
    }
  }, [recommendationsQuery.error, recommendationsQuery.isError]);

  const onContactsRefresh = useCallback(async () => {
    setContactsRefreshing(true);
    try {
      if (isSearchingContacts) {
        await contactSearchQuery.refetch();
      } else {
        await Promise.all([
          contactsQuery.refetch(),
          recommendationsQuery.refetch(),
        ]);
      }
    } finally {
      setContactsRefreshing(false);
    }
  }, [
    contactSearchQuery,
    contactsQuery,
    isSearchingContacts,
    recommendationsQuery,
  ]);

  const onConversationsRefresh = useCallback(async () => {
    setConversationsRefreshing(true);
    try {
      if (isSearchingConversations) {
        await conversationSearchQuery.refetch();
      } else {
        await conversationsQuery.refetch();
      }
    } finally {
      setConversationsRefreshing(false);
    }
  }, [conversationSearchQuery, conversationsQuery, isSearchingConversations]);

  const loadMoreConversations = useCallback(() => {
    const query = isSearchingConversations
      ? conversationSearchQuery
      : conversationsQuery;
    if (query.hasNextPage && !query.isFetching) {
      query.fetchNextPage();
    }
  }, [conversationSearchQuery, conversationsQuery, isSearchingConversations]);

  const loadMoreContacts = useCallback(() => {
    const query = isSearchingContacts ? contactSearchQuery : contactsQuery;
    if (query.hasNextPage && !query.isFetching) {
      query.fetchNextPage();
    }
  }, [contactSearchQuery, contactsQuery, isSearchingContacts]);

  const handleMessagePress = useCallback(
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

  const handleUserPress = useCallback(
    (userId: string) => {
      navigation.navigate(SCREENS.USER_PROFILE_SCREEN, { userId });
    },
    [navigation],
  );

  const handleFriendPress = useCallback((contact: ContactResponse) => {
    setSelectedFriend(contact);
    friendActionsSheetRef.current?.present();
  }, []);

  const handleCloseFriendActions = useCallback(() => {
    friendActionsSheetRef.current?.dismiss();
  }, []);

  const handleFriendActionsDismissed = useCallback(() => {
    setSelectedFriend(null);
  }, []);

  const handleUnfriend = useCallback(() => {
    if (!selectedFriend) return;

    Alert.alert(
      ALERT_MESSAGES.CONTACT_REMOVE_CONFIRMATION.title,
      ALERT_MESSAGES.CONTACT_REMOVE_CONFIRMATION.message,
      [
        { text: UI_TEXT.NO, style: 'cancel' },
        {
          text: UI_TEXT.YES,
          style: 'destructive',
          onPress: () => {
            unfriendMutation.mutate(
              {
                contactId: selectedFriend.id,
                userId: selectedFriend.contactUserId,
              },
              {
                onSuccess: handleCloseFriendActions,
                onError: error => {
                  if (isSessionExpiredError(error)) return;
                  Alert.alert(
                    ALERT_MESSAGES.CONTACT_REMOVE_ERROR.title,
                    ALERT_MESSAGES.CONTACT_REMOVE_ERROR.message,
                  );
                },
              },
            );
          },
        },
      ],
    );
  }, [handleCloseFriendActions, selectedFriend, unfriendMutation]);

  const handleConversationPress = useCallback(
    (conversation: ConversationResponse) => {
      navigation.navigate(SCREENS.CHAT_SCREEN, { conversation });
    },
    [navigation],
  );

  const handleOpenCurrentUserProfile = useCallback(() => {
    navigation.navigate(SCREENS.CURRENT_USER_PROFILE_SCREEN);
  }, [navigation]);

  const dashboardTitle =
    activeView === DASHBOARD_VIEWS.CONTACTS
      ? UI_TEXT.CONTACTS
      : activeView === DASHBOARD_VIEWS.NOTIFICATIONS
      ? UI_TEXT.NOTIFICATIONS
      : UI_TEXT.MESSAGES;

  const handleAddFriend = useCallback(
    async (userId: string) => {
      try {
        await addFriendMutation.mutateAsync(userId);
      } catch (error) {
        if (isSessionExpiredError(error)) return;
        Alert.alert(
          ALERT_MESSAGES.CONTACT_ADD_ERROR.title,
          ALERT_MESSAGES.CONTACT_ADD_ERROR.message,
        );
      }
    },
    [addFriendMutation],
  );

  return (
    <>
      <ScreenContainer title={dashboardTitle} isBlockedBack>
        <View style={styles.dashboardContent}>
          <View style={styles.viewContent}>
            {activeView === DASHBOARD_VIEWS.MESSAGES && (
              <>
                <SearchField
                  value={conversationSearch}
                  placeholder={UI_TEXT.SEARCH_CONVERSATIONS}
                  onChangeText={setConversationSearch}
                />
                <ConversationList
                  conversations={displayedConversations}
                  loading={
                    isSearchingConversations
                      ? conversationSearchQuery.isPending
                      : conversationsQuery.isPending
                  }
                  refreshing={conversationsRefreshing}
                  onRefresh={onConversationsRefresh}
                  onPress={handleConversationPress}
                  searching={isSearchingConversations}
                  fetchingMore={
                    isSearchingConversations
                      ? conversationSearchQuery.isFetchingNextPage
                      : conversationsQuery.isFetchingNextPage
                  }
                  onEndReached={loadMoreConversations}
                  onStartReached={() => {
                    const query = isSearchingConversations
                      ? conversationSearchQuery
                      : conversationsQuery;
                    if (query.hasPreviousPage && !query.isFetching)
                      query.fetchPreviousPage();
                  }}
                />
              </>
            )}
            {activeView === DASHBOARD_VIEWS.CONTACTS && (
              <>
                <SearchField
                  value={contactSearch}
                  placeholder={UI_TEXT.SEARCH_CONTACTS}
                  onChangeText={setContactSearch}
                />
                <ContactList
                  contacts={displayedContacts}
                  loading={
                    isSearchingContacts
                      ? contactSearchQuery.isPending
                      : contactsQuery.isPending
                  }
                  onUserPress={handleUserPress}
                  onMessagePress={handleMessagePress}
                  onFriendPress={handleFriendPress}
                  onRefresh={onContactsRefresh}
                  refreshing={contactsRefreshing}
                  recommendations={recommendationsQuery.data ?? []}
                  recommendationsLoading={recommendationsQuery.isPending}
                  addingUserId={
                    addFriendMutation.isPending
                      ? addFriendMutation.variables
                      : undefined
                  }
                  onAddFriend={handleAddFriend}
                  searching={isSearchingContacts}
                  fetchingMore={
                    isSearchingContacts
                      ? contactSearchQuery.isFetchingNextPage
                      : contactsQuery.isFetchingNextPage
                  }
                  onEndReached={loadMoreContacts}
                  onStartReached={() => {
                    const query = isSearchingContacts
                      ? contactSearchQuery
                      : contactsQuery;
                    if (query.hasPreviousPage && !query.isFetching)
                      query.fetchPreviousPage();
                  }}
                />
              </>
            )}
            {activeView === DASHBOARD_VIEWS.NOTIFICATIONS && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>
                  {UI_TEXT.NOTIFICATIONS_COMING_SOON}
                </Text>
              </View>
            )}
          </View>
          <DashboardBottomNavigation
            activeView={activeView}
            onViewChange={setActiveView}
            onMePress={handleOpenCurrentUserProfile}
          />
        </View>
      </ScreenContainer>
      <FriendActionsSheet
        ref={friendActionsSheetRef}
        contact={selectedFriend}
        removing={unfriendMutation.isPending}
        onRequestClose={handleCloseFriendActions}
        onDismiss={handleFriendActionsDismissed}
        onUnfriend={handleUnfriend}
      />
    </>
  );
}

const styles = StyleSheet.create({
  dashboardContent: {
    flex: 1,
  },
  viewContent: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyStateText: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: 'center',
  },
});

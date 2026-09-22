import React, { useCallback } from 'react';
import { StyleSheet, Text, Pressable, Alert } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigation, NavigationProp, RouteProp } from '@react-navigation/native';
import ChatInput from '../components/ChatInput';
import ChatMessageList from '../components/ChatMessageList';
import ScreenContainer from '../components/ScreenContainer';
import { createMessage, getMessages } from '../api/messages';
import { queryKeys } from '../constants/queryKeys';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { useLogoutMutation } from '../hooks/mutations/useAuthMutations';
import { SCREENS } from '../navigations/constants';
import { RootStackParamList } from '../navigations';

type Message = {
  id: string;
  text: string;
  sender?: 'me' | 'other';
};

type ChatScreenRouteProp = RouteProp<RootStackParamList, typeof SCREENS.CHAT_SCREEN>;

type Props = {
  onLogout?: () => void;
  route?: ChatScreenRouteProp;
};

export default function ChatScreen({ onLogout, route }: Props) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const logoutMutation = useLogoutMutation();
  const contact = route?.params?.contact;
  const messageScopeId = contact?.contactUserId ?? 'default';
  const displayName = contact
    ? `${contact.firstName} ${contact.lastName}`.trim()
    : 'PulseChat';

  const messagesQuery = useQuery({
    queryKey: queryKeys.messages(messageScopeId),
    queryFn: getMessages,
  });
  const sendMessageMutation = useMutation({
    mutationFn: createMessage,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.messages(messageScopeId),
      });
    },
  });
  const messages: Message[] = messagesQuery.data?.map((message, index) => ({
    id: String(message.id ?? `message-${index}`),
    text: String(message.text ?? ''),
    sender: message.uid ? 'other' : 'other',
  })) ?? [
    {
      id: 'welcome',
      text: contact ? `Chat with ${displayName}` : 'Welcome to PulseChat!',
      sender: 'other',
    },
  ];

  const handleSend = useCallback(async (text: string) => {
    if (!text.trim()) return;
    try {
      await sendMessageMutation.mutateAsync({ text: text.trim() });
    } catch {
      Alert.alert(
        ALERT_MESSAGES.MESSAGE_SEND_ERROR.title,
        ALERT_MESSAGES.MESSAGE_SEND_ERROR.message,
      );
    }
  }, [sendMessageMutation]);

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
      title={displayName}
      isBlockedBack={false}
      headerRight={
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      }
    >
      <ChatMessageList messages={messages} />
      <ChatInput onSend={handleSend} />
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

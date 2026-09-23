import React, { useCallback, useEffect } from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { InfiniteData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { NavigationProp, RouteProp, useNavigation } from '@react-navigation/native';
import ChatInput from '../components/ChatInput';
import ChatMessageList from '../components/ChatMessageList';
import ScreenContainer from '../components/ScreenContainer';
import { getOrCreateDirectConversation } from '../api/conversations';
import { createMessage, getMessages, markConversationRead } from '../api/messages';
import { queryKeys } from '../constants/queryKeys';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { useLogoutMutation } from '../hooks/mutations/useAuthMutations';
import { SCREENS } from '../navigations/constants';
import { RootStackParamList } from '../navigations';
import type { MessageCreateRequest } from '../types/request';
import type { MessagePageResponse, MessageResponse } from '../types/response';

type ChatScreenRouteProp = RouteProp<RootStackParamList, typeof SCREENS.CHAT_SCREEN>;
type Props = { onLogout?: () => void; route: ChatScreenRouteProp };

const createClientMessageId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function ChatScreen({ onLogout, route }: Props) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const logoutMutation = useLogoutMutation();
  const contact = route.params?.contact;
  const initialConversation = route.params?.conversation;
  const conversationQuery = useQuery({
    queryKey: queryKeys.conversation(contact?.id ?? initialConversation?.id ?? 'unknown'),
    queryFn: () => getOrCreateDirectConversation(contact!.id),
    enabled: !initialConversation && Boolean(contact?.id),
    initialData: initialConversation,
  });
  const conversation = initialConversation ?? conversationQuery.data;
  const conversationId = conversation?.id;
  const displayName = contact?.alias
    || `${contact?.firstName ?? conversation?.otherFirstName ?? ''} ${contact?.lastName ?? conversation?.otherLastName ?? ''}`.trim()
    || conversation?.otherUsername
    || 'PulseChat';

  const messagesQuery = useInfiniteQuery({
    queryKey: queryKeys.messages(conversationId ?? 'pending'),
    queryFn: ({ pageParam }) => getMessages({ conversationId: conversationId!, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.nextCursor ?? undefined,
    enabled: Boolean(conversationId),
  });

  const sendMessageMutation = useMutation({
    mutationFn: (request: MessageCreateRequest) => createMessage({ conversationId: conversationId!, request }),
    onMutate: async request => {
      if (!conversationId) return;
      const key = queryKeys.messages(conversationId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<InfiniteData<MessagePageResponse>>(key);
      const optimistic: MessageResponse = {
        id: request.clientMessageId,
        conversationId,
        senderId: 'current-user',
        replyToMessageId: request.replyToMessageId ?? null,
        clientMessageId: request.clientMessageId,
        messageType: request.messageType ?? 'TEXT',
        content: request.content,
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
        editedAt: null,
        deletedAt: null,
        sentByCurrentUser: true,
      };
      queryClient.setQueryData<InfiniteData<MessagePageResponse>>(key, current => {
        if (!current) return { pageParams: [undefined], pages: [{ items: [optimistic], nextCursor: null, hasMore: false }] };
        return { ...current, pages: current.pages.map((page, index) => index === 0 ? { ...page, items: [optimistic, ...page.items] } : page) };
      });
      return { previous };
    },
    onError: (_error, _request, context) => {
      if (conversationId && context?.previous) queryClient.setQueryData(queryKeys.messages(conversationId), context.previous);
    },
    onSettled: async () => {
      if (conversationId) await queryClient.invalidateQueries({ queryKey: queryKeys.messages(conversationId) });
    },
  });

  const messages = messagesQuery.data?.pages.flatMap(page => page.items).map(message => ({
    id: message.id,
    text: message.status === 'DELETED' ? 'Message deleted' : message.content ?? '',
    createdAt: message.createdAt,
    sender: message.sentByCurrentUser ? 'me' as const : 'other' as const,
  })) ?? [];

  useEffect(() => {
    const newest = messagesQuery.data?.pages[0]?.items[0];
    if (conversationId && newest && !newest.sentByCurrentUser) {
      markConversationRead({ conversationId, messageId: newest.id }).catch(() => undefined);
    }
  }, [conversationId, messagesQuery.data]);

  const handleSend = useCallback(async (text: string) => {
    if (!conversationId || !text.trim()) return;
    try {
      await sendMessageMutation.mutateAsync({ clientMessageId: createClientMessageId(), content: text.trim(), messageType: 'TEXT' });
    } catch {
      Alert.alert(ALERT_MESSAGES.MESSAGE_SEND_ERROR.title, ALERT_MESSAGES.MESSAGE_SEND_ERROR.message);
    }
  }, [conversationId, sendMessageMutation]);

  const handleLogout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
      onLogout?.();
      navigation.reset({ index: 0, routes: [{ name: SCREENS.AUTH_SCREEN }] });
    } catch {
      Alert.alert(ALERT_MESSAGES.LOGOUT_ERROR.title, ALERT_MESSAGES.LOGOUT_ERROR.message);
    }
  }, [logoutMutation, navigation, onLogout]);

  useEffect(() => {
    if (conversationQuery.isError) Alert.alert(ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.title, ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.message);
  }, [conversationQuery.isError]);

  return (
    <ScreenContainer title={displayName} isBlockedBack={false} headerRight={<Pressable style={styles.logoutButton} onPress={handleLogout}><Text style={styles.logoutText}>Logout</Text></Pressable>}>
      <ChatMessageList messages={messages} onLoadMore={() => messagesQuery.hasNextPage && !messagesQuery.isFetchingNextPage && messagesQuery.fetchNextPage()} loadingMore={messagesQuery.isFetchingNextPage} />
      <ChatInput onSend={handleSend} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  logoutButton: { backgroundColor: '#ef4444', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  logoutText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});

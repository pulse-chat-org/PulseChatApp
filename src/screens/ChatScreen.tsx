import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert } from 'react-native';
import {
  NavigationProp,
  RouteProp,
  useNavigation,
} from '@react-navigation/native';
import ChatInput from '../components/ChatInput';
import ChatMessageList from '../components/ChatMessageList';
import AppButton from '../components/AppButton';
import ScreenContainer from '../components/ScreenContainer';
import { ALERT_MESSAGES } from '../constants/alertMessage';
import { SCREENS } from '../constants/navigation';
import { RootStackParamList } from '../navigations';
import { ChatReplyContext } from '../contexts/ChatReplyContext';
import type { MessageResponse } from '../types/response';
import { MESSAGE_QUERY_FALLBACK, MESSAGE_TYPES } from '../constants/messages';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { Info } from 'lucide-react-native';
import Avatar from '../components/Avatar';
import { AVATAR_SIZES } from '../constants/avatar';
import { useDirectConversationQuery } from '../hooks/queries/useConversationQueries';
import { useMessagesQuery } from '../hooks/queries/useMessageQueries';
import {
  useDeleteMessageMutation,
  useMarkConversationReadMutation,
  useSendMessageMutation,
  useUpdateMessageMutation,
} from '../hooks/mutations/useMessageMutations';

type ChatScreenRouteProp = RouteProp<
  RootStackParamList,
  typeof SCREENS.CHAT_SCREEN
>;
type ChatScreenProps = { route: ChatScreenRouteProp };

const createClientMessageId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function ChatScreen({ route }: ChatScreenProps) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const contact = route.params?.contact;
  const initialConversation = route.params?.conversation;
  const notificationConversationId = route.params?.conversationId;
  const [replyingToMessage, setReplyingToMessage] =
    useState<MessageResponse | null>(null);
  const [editingMessage, setEditingMessage] = useState<MessageResponse | null>(
    null,
  );
  const lastReadTarget = useRef<string | null>(null);
  const conversationQuery = useDirectConversationQuery({
    contactId: contact?.id,
    initialConversation,
  });
  const conversation = initialConversation ?? conversationQuery.data;
  const conversationId = conversation?.id ?? notificationConversationId;
  const targetUserId = contact?.contactUserId ?? conversation?.otherUserId;
  const displayName =
    contact?.alias ||
    `${contact?.firstName ?? conversation?.otherFirstName ?? ''} ${
      contact?.lastName ?? conversation?.otherLastName ?? ''
    }`.trim() ||
    conversation?.otherUsername ||
    UI_TEXT.APP_NAME;
  const targetAvatarUrl = contact?.avatarUrl ?? conversation?.otherAvatarUrl;

  const messagesQuery = useMessagesQuery(conversationId);
  const sendMessageMutation = useSendMessageMutation(conversationId);
  const updateMessageMutation = useUpdateMessageMutation(conversationId);
  const deleteMessageMutation = useDeleteMessageMutation(conversationId);
  const { mutate: markRead } = useMarkConversationReadMutation();

  const messages = useMemo(
    () => messagesQuery.data?.pages.flatMap(page => page.items) ?? [],
    [messagesQuery.data],
  );

  const handleVisibleMessagesChanged = useCallback(
    (visibleMessages: MessageResponse[]) => {
      if (!conversationId) return;
      const newestVisibleIncoming = visibleMessages.find(
        message => !message.sentByCurrentUser,
      );
      if (!newestVisibleIncoming) return;
      const target = `${newestVisibleIncoming.id}:${newestVisibleIncoming.version}`;
      if (lastReadTarget.current === target) return;
      lastReadTarget.current = target;

      markRead(
        {
          conversationId,
          messageId: newestVisibleIncoming.id,
          version: newestVisibleIncoming.version,
        },
        {
          onError: () => {
            lastReadTarget.current = null;
          },
        },
      );
    },
    [conversationId, markRead],
  );

  const handleSend = useCallback(
    async (text: string) => {
      if (!conversationId || !text.trim()) return;
      try {
        await sendMessageMutation.mutateAsync({
          clientMessageId: createClientMessageId(),
          content: text.trim(),
          messageType: MESSAGE_TYPES.TEXT,
          replyToMessageId: replyingToMessage?.id,
        });
        setReplyingToMessage(null);
      } catch {
        Alert.alert(
          ALERT_MESSAGES.MESSAGE_SEND_ERROR.title,
          ALERT_MESSAGES.MESSAGE_SEND_ERROR.message,
        );
      }
    },
    [conversationId, replyingToMessage?.id, sendMessageMutation],
  );

  const handleEdit = useCallback(
    async (messageId: string, text: string) => {
      try {
        await updateMessageMutation.mutateAsync({ messageId, content: text });
      } catch {
        Alert.alert(
          ALERT_MESSAGES.MESSAGE_UPDATE_ERROR.title,
          ALERT_MESSAGES.MESSAGE_UPDATE_ERROR.message,
        );
      }
    },
    [updateMessageMutation],
  );

  const handleDelete = useCallback(
    (message: MessageResponse) => {
      deleteMessageMutation.mutate(message.id, {
        onError: () =>
          Alert.alert(
            ALERT_MESSAGES.MESSAGE_DELETE_ERROR.title,
            ALERT_MESSAGES.MESSAGE_DELETE_ERROR.message,
          ),
      });
    },
    [deleteMessageMutation],
  );

  const replyContextValue = useMemo(
    () => ({
      replyingToMessage,
      selectReplyMessage: setReplyingToMessage,
      clearReplyMessage: () => setReplyingToMessage(null),
      editingMessage,
      selectEditMessage: (message: MessageResponse) => {
        setReplyingToMessage(null);
        setEditingMessage(message);
      },
      clearEditMessage: () => setEditingMessage(null),
      deleteMessage: handleDelete,
    }),
    [editingMessage, handleDelete, replyingToMessage],
  );

  const handleOpenUserProfile = useCallback(() => {
    if (!targetUserId) return;
    navigation.navigate(SCREENS.USER_PROFILE_SCREEN, { userId: targetUserId });
  }, [navigation, targetUserId]);

  useEffect(() => {
    if (conversationQuery.isError)
      Alert.alert(
        ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.title,
        ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.message,
      );
  }, [conversationQuery.isError]);

  return (
    <ChatReplyContext.Provider value={replyContextValue}>
      <ScreenContainer
        title={displayName}
        isBlockedBack={false}
        titleLeading={
          <Avatar
            url={targetAvatarUrl}
            fullName={displayName}
            size={AVATAR_SIZES.MINI}
          />
        }
        headerRight={
          <AppButton
            title=""
            icon={Info}
            variant="ghost"
            compact
            disabled={!targetUserId}
            accessibilityLabel={ACCESSIBILITY_LABELS.VIEW_USER_PROFILE}
            onPress={handleOpenUserProfile}
          />
        }
      >
        <ChatMessageList
          messages={messages}
          targetFullName={displayName}
          targetAvatarUrl={targetAvatarUrl}
          loading={
            (!conversationId &&
              Boolean(contact?.id) &&
              conversationQuery.isPending) ||
            (Boolean(conversationId) && messagesQuery.isPending)
          }
          onLoadMore={() =>
            messagesQuery.hasNextPage &&
            !messagesQuery.isFetchingNextPage &&
            messagesQuery.fetchNextPage()
          }
          loadingMore={messagesQuery.isFetchingNextPage}
          onVisibleMessagesChanged={handleVisibleMessagesChanged}
        />
        <ChatInput
          key={editingMessage?.id ?? MESSAGE_QUERY_FALLBACK.COMPOSER}
          onSend={handleSend}
          onEdit={handleEdit}
        />
      </ScreenContainer>
    </ChatReplyContext.Provider>
  );
}

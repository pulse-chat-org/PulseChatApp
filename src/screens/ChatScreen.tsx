import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert, StyleSheet } from 'react-native';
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
import {
  MESSAGE_QUERY_FALLBACK,
  MESSAGE_TRANSFER_STATUS,
  MESSAGE_TYPES,
} from '../constants/messages';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { Info } from 'lucide-react-native';
import Avatar from '../components/Avatar';
import { AVATAR_SIZES } from '../constants/avatar';
import {
  useConversationByIdQuery,
  useDirectConversationQuery,
} from '../hooks/queries/useConversationQueries';
import { useMessagesQuery } from '../hooks/queries/useMessageQueries';
import {
  useDeleteMessageMutation,
  useMarkConversationReadMutation,
  useSendMessageMutation,
  useUpdateMessageMutation,
} from '../hooks/mutations/useMessageMutations';
import { FIREBASE_MESSAGING_LOGS } from '../constants/firebaseMessaging';
import { dismissMessageNotification } from '../services/notification/android/synchronizeMessageNotification';
import { isSessionExpiredError } from '../api/errors';
import Skeleton, { SkeletonGroup } from '../components/Skeleton';
import { SKELETON_DIMENSIONS } from '../constants/skeleton';
import { useUserProfileQuery } from '../hooks/queries/useUserQueries';

type ChatScreenRouteProp = RouteProp<
  RootStackParamList,
  typeof SCREENS.CHAT_SCREEN
>;
type ChatScreenProps = { route: ChatScreenRouteProp };

function compareMessageOrder(
  first: MessageResponse,
  second: MessageResponse,
): number {
  if (first.createdAt !== second.createdAt) {
    return first.createdAt < second.createdAt ? -1 : 1;
  }
  if (first.id === second.id) return 0;
  return first.id < second.id ? -1 : 1;
}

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
  const latestQueuedReadRef = useRef<MessageResponse | null>(null);
  const pendingReadRef = useRef<MessageResponse | null>(null);
  const readRequestInFlightRef = useRef(false);
  const directConversationQuery = useDirectConversationQuery({
    contactId: contact?.id,
    initialConversation,
  });
  const notificationConversationQuery = useConversationByIdQuery(
    notificationConversationId,
  );
  const conversation =
    initialConversation ??
    directConversationQuery.data ??
    notificationConversationQuery.data;
  const conversationId = conversation?.id ?? notificationConversationId;
  const targetUserId = contact?.contactUserId ?? conversation?.otherUserId;
  const targetProfileQuery = useUserProfileQuery(targetUserId ?? undefined);
  const displayName =
    contact?.alias ||
    `${contact?.firstName ?? conversation?.otherFirstName ?? ''} ${
      contact?.lastName ?? conversation?.otherLastName ?? ''
    }`.trim() ||
    conversation?.otherUsername ||
    UI_TEXT.APP_NAME;
  const targetAvatarUrl =
    targetProfileQuery.data?.avatarUrl ??
    contact?.avatarUrl ??
    conversation?.otherAvatarUrl;
  const targetOnline =
    targetProfileQuery.data?.online ??
    contact?.online ??
    conversation?.otherUserOnline ??
    false;
  const isConversationDetailsLoading =
    (!initialConversation &&
      Boolean(contact?.id) &&
      directConversationQuery.isPending) ||
    (Boolean(notificationConversationId) &&
      notificationConversationQuery.isPending);

  const messagesQuery = useMessagesQuery(conversationId);
  const sendMessageMutation = useSendMessageMutation(conversationId);
  const updateMessageMutation = useUpdateMessageMutation(conversationId);
  const deleteMessageMutation = useDeleteMessageMutation(conversationId);
  const { mutateAsync: markRead } = useMarkConversationReadMutation();

  const messagePages = messagesQuery.data?.pages;
  const messages = useMemo(
    () => messagePages?.flatMap(page => page.items) ?? [],
    [messagePages],
  );

  const flushPendingReads = useCallback(async () => {
    if (!conversationId || readRequestInFlightRef.current) return;

    readRequestInFlightRef.current = true;
    try {
      while (pendingReadRef.current) {
        const target = pendingReadRef.current;
        pendingReadRef.current = null;

        try {
          await markRead({
            conversationId,
            messageId: target.id,
            version: target.version,
          });
        } catch {
          latestQueuedReadRef.current = null;
          pendingReadRef.current = null;
          return;
        }
      }
    } finally {
      readRequestInFlightRef.current = false;
    }
  }, [conversationId, markRead]);

  const handleVisibleMessagesChanged = useCallback(
    (visibleMessages: MessageResponse[]) => {
      if (!conversationId) return;

      const newestVisibleIncoming = visibleMessages
        .filter(message => !message.sentByCurrentUser)
        .reduce<MessageResponse | null>(
          (newest, message) =>
            !newest || compareMessageOrder(message, newest) > 0
              ? message
              : newest,
          null,
        );
      if (
        !newestVisibleIncoming ||
        newestVisibleIncoming.recipientTransferStatus ===
          MESSAGE_TRANSFER_STATUS.READ
      ) {
        return;
      }

      const latestQueuedRead = latestQueuedReadRef.current;
      if (
        latestQueuedRead &&
        compareMessageOrder(newestVisibleIncoming, latestQueuedRead) <= 0
      ) {
        return;
      }

      latestQueuedReadRef.current = newestVisibleIncoming;
      pendingReadRef.current = newestVisibleIncoming;
      void flushPendingReads();
    },
    [conversationId, flushPendingReads],
  );

  const handleSend = useCallback(
    async (text: string) => {
      if (!conversationId || !text.trim()) return;
      try {
        if (messagesQuery.hasPreviousPage || !messagesQuery.atLatest)
          await messagesQuery.jumpToLatest();
        await sendMessageMutation.mutateAsync({
          clientMessageId: createClientMessageId(),
          content: text.trim(),
          messageType: MESSAGE_TYPES.TEXT,
          replyToMessageId: replyingToMessage?.id,
        });
        setReplyingToMessage(null);
      } catch (error) {
        if (isSessionExpiredError(error)) return;
        Alert.alert(
          ALERT_MESSAGES.MESSAGE_SEND_ERROR.title,
          ALERT_MESSAGES.MESSAGE_SEND_ERROR.message,
        );
      }
    },
    [conversationId, replyingToMessage?.id, sendMessageMutation, messagesQuery],
  );

  const handleEdit = useCallback(
    async (messageId: string, text: string) => {
      try {
        await updateMessageMutation.mutateAsync({ messageId, content: text });
      } catch (error) {
        if (isSessionExpiredError(error)) return;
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
        onError: error => {
          if (isSessionExpiredError(error)) return;
          Alert.alert(
            ALERT_MESSAGES.MESSAGE_DELETE_ERROR.title,
            ALERT_MESSAGES.MESSAGE_DELETE_ERROR.message,
          );
        },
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
    const queryError =
      directConversationQuery.error ?? notificationConversationQuery.error;
    if (queryError && !isSessionExpiredError(queryError)) {
      Alert.alert(
        ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.title,
        ALERT_MESSAGES.CONVERSATION_OPEN_ERROR.message,
      );
    }
  }, [directConversationQuery.error, notificationConversationQuery.error]);

  useEffect(() => {
    if (!conversationId) {
      return;
    }

    dismissMessageNotification(conversationId).catch(error => {
      console.warn(FIREBASE_MESSAGING_LOGS.NOTIFICATION_DISMISS_FAILED, error);
    });
  }, [conversationId]);

  return (
    <ChatReplyContext.Provider value={replyContextValue}>
      <ScreenContainer
        title={isConversationDetailsLoading ? '' : displayName}
        isBlockedBack={false}
        titleLeading={
          isConversationDetailsLoading ? (
            <SkeletonGroup style={styles.headerSkeleton}>
              <Skeleton
                width={AVATAR_SIZES.MINI}
                height={AVATAR_SIZES.MINI}
                borderRadius={AVATAR_SIZES.MINI / 2}
              />
              <Skeleton
                width={SKELETON_DIMENSIONS.CHAT_HEADER_NAME_WIDTH}
                height={SKELETON_DIMENSIONS.CHAT_HEADER_NAME_HEIGHT}
                borderRadius={SKELETON_DIMENSIONS.TEXT_RADIUS}
              />
            </SkeletonGroup>
          ) : (
            <Avatar
              userId={targetUserId ?? undefined}
              url={targetAvatarUrl}
              fullName={displayName}
              size={AVATAR_SIZES.MINI}
              online={targetOnline}
            />
          )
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
          targetUserId={targetUserId ?? undefined}
          targetOnline={targetOnline}
          loading={
            isConversationDetailsLoading ||
            (Boolean(conversationId) && messagesQuery.isPending)
          }
          onLoadMore={() =>
            messagesQuery.hasNextPage &&
            !messagesQuery.isFetching &&
            messagesQuery.fetchNextPage()
          }
          loadingMore={messagesQuery.isFetchingNextPage}
          hasNewer={messagesQuery.hasPreviousPage}
          loadingNewer={messagesQuery.isFetchingPreviousPage}
          onLoadNewer={() =>
            messagesQuery.hasPreviousPage &&
            !messagesQuery.isFetching &&
            messagesQuery.fetchPreviousPage()
          }
          onJumpToLatest={messagesQuery.jumpToLatest}
          onLatestPositionChange={messagesQuery.setAtLatest}
          historyAnchor={JSON.stringify(messagesQuery.data?.pageParams[0])}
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

const styles = StyleSheet.create({
  headerSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});

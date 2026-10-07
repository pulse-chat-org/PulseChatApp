import React, { useCallback } from 'react';
import { Alert, View, Text, StyleSheet, Pressable } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { Reply } from 'lucide-react-native';
import { colors } from '../theme';
import { useChatReply } from '../contexts/ChatReplyContext';
import type { MessageResponse } from '../types/response';
import { MESSAGE_STATUS, MESSAGE_TRANSFER_STATUS } from '../constants/messages';
import { UI_TEXT } from '../constants/uiText';
import { useMessageSwipeGesture } from '../hooks/useMessageSwipeGesture';
import Avatar from './Avatar';
import { AVATAR_SIZES } from '../constants/avatar';

type ChatMessageItemProps = {
  message: MessageResponse;
  showDeliveryStatus: boolean;
  showReadAvatar: boolean;
  targetFullName: string;
  targetAvatarUrl?: string | null;
  targetUserId?: string;
  targetOnline: boolean;
};

function ChatMessageItem({
  message,
  showDeliveryStatus,
  showReadAvatar,
  targetFullName,
  targetAvatarUrl,
  targetUserId,
  targetOnline,
}: ChatMessageItemProps) {
  const { selectReplyMessage, selectEditMessage, deleteMessage } =
    useChatReply();
  const isMe = message.sentByCurrentUser;
  const canReply =
    message.status !== MESSAGE_STATUS.DELETED && Boolean(message.content);
  const handleReply = useCallback(() => {
    if (canReply) selectReplyMessage(message);
  }, [canReply, message, selectReplyMessage]);

  const { gesture, animatedContentStyle, animatedActionStyle } =
    useMessageSwipeGesture({
      enabled: canReply,
      swipesLeft: isMe,
      onSwipeAction: handleReply,
    });

  const handleLongPress = useCallback(() => {
    if (!isMe || !canReply) return;
    Alert.alert(UI_TEXT.MESSAGE_ACTIONS, undefined, [
      { text: UI_TEXT.EDIT, onPress: () => selectEditMessage(message) },
      {
        text: UI_TEXT.DELETE,
        style: 'destructive',
        onPress: () =>
          Alert.alert(UI_TEXT.DELETE, UI_TEXT.DELETE_MESSAGE_CONFIRMATION, [
            { text: UI_TEXT.CANCEL, style: 'cancel' },
            {
              text: UI_TEXT.DELETE,
              style: 'destructive',
              onPress: () => deleteMessage(message),
            },
          ]),
      },
      { text: UI_TEXT.CANCEL, style: 'cancel' },
    ]);
  }, [canReply, deleteMessage, isMe, message, selectEditMessage]);

  const deliveryText =
    message.transfer?.status === MESSAGE_TRANSFER_STATUS.DELIVERED
      ? UI_TEXT.MESSAGE_DELIVERED
      : UI_TEXT.MESSAGE_SENT;

  return (
    <View style={styles.messageContainer}>
      {message.status === MESSAGE_STATUS.EDITED && (
        <Text
          style={[
            styles.editedLabel,
            isMe ? styles.editedLabelRight : styles.editedLabelLeft,
          ]}
        >
          {UI_TEXT.MESSAGE_EDITED}
        </Text>
      )}
      <View style={[styles.row, isMe ? styles.rowRight : styles.rowLeft]}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.replyAction,
            isMe ? styles.replyActionRight : styles.replyActionLeft,
            animatedActionStyle,
          ]}
        >
          <Reply color={colors.text} size={22} />
        </Animated.View>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.bubbleBoundary, animatedContentStyle]}>
            <Pressable
              style={[
                styles.bubble,
                isMe ? styles.bubbleMe : styles.bubbleOther,
              ]}
              onLongPress={handleLongPress}
            >
              <Text
                style={[
                  styles.text,
                  isMe ? styles.textMe : styles.textOther,
                  message.status === MESSAGE_STATUS.DELETED &&
                    styles.deletedText,
                ]}
              >
                {message.status === MESSAGE_STATUS.DELETED
                  ? UI_TEXT.MESSAGE_DELETED
                  : message.content}
              </Text>
            </Pressable>
          </Animated.View>
        </GestureDetector>
      </View>
      {showDeliveryStatus && (
        <Text style={styles.deliveryStatus}>{deliveryText}</Text>
      )}
      {showReadAvatar && (
        <View style={styles.readReceipt}>
          <Avatar
            userId={targetUserId}
            url={targetAvatarUrl}
            fullName={targetFullName}
            size={AVATAR_SIZES.READ_RECEIPT}
            online={targetOnline}
          />
        </View>
      )}
    </View>
  );
}

export default React.memo(ChatMessageItem);

const styles = StyleSheet.create({
  messageContainer: {
    marginVertical: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 0,
    paddingHorizontal: 12,
  },
  rowLeft: {
    justifyContent: 'flex-start',
  },
  rowRight: {
    justifyContent: 'flex-end',
  },
  bubbleBoundary: {
    maxWidth: '80%',
  },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
  },
  bubbleMe: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  text: {
    fontSize: 16,
  },
  textMe: {
    color: colors.white,
  },
  textOther: {
    color: colors.text,
  },
  deletedText: {
    fontStyle: 'italic',
  },
  editedLabel: {
    color: colors.textMuted,
    fontSize: 11,
    marginBottom: 3,
  },
  editedLabelLeft: {
    alignSelf: 'flex-start',
    marginLeft: 14,
  },
  editedLabelRight: {
    alignSelf: 'flex-end',
    marginRight: 14,
  },
  deliveryStatus: {
    alignSelf: 'flex-end',
    color: colors.textMuted,
    fontSize: 11,
    paddingHorizontal: 14,
    marginTop: 3,
  },
  readReceipt: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    marginTop: 3,
  },
  replyAction: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 72,
    justifyContent: 'center',
  },
  replyActionLeft: {
    left: 12,
    alignItems: 'flex-start',
    paddingLeft: 20,
  },
  replyActionRight: {
    right: 12,
    alignItems: 'flex-end',
    paddingRight: 20,
  },
});

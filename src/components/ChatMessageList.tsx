import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  View,
  StyleSheet,
  ListRenderItem,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  Text,
} from 'react-native';
import ChatMessageItem from './ChatMessageItem';
import type { MessageResponse } from '../types/response';
import { colors } from '../theme';
import { listStyles } from '../constants/styles/listStyles';
import {
  MESSAGE_LIST_CONFIG,
  MESSAGE_TRANSFER_STATUS,
} from '../constants/messages';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { ChevronDown } from 'lucide-react-native';

type ChatMessageListProps = {
  messages: MessageResponse[];
  onLoadMore?: () => void;
  loadingMore?: boolean;
  loading?: boolean;
  onVisibleMessagesChanged?: (messages: MessageResponse[]) => void;
  targetFullName: string;
  targetAvatarUrl?: string | null;
};

type MessageViewToken = {
  isViewable: boolean;
  item: MessageResponse;
};

export default function ChatMessageList({
  messages,
  onLoadMore,
  loadingMore,
  loading,
  onVisibleMessagesChanged,
  targetFullName,
  targetAvatarUrl,
}: ChatMessageListProps) {
  const listRef = React.useRef<FlatList<MessageResponse>>(null);
  const previousIdsRef = React.useRef<Set<string> | null>(null);
  const previousLatestMessageIdRef = React.useRef<string | null>(null);
  const isAtBottomRef = React.useRef(true);
  const visibleMessagesCallbackRef = React.useRef(onVisibleMessagesChanged);
  visibleMessagesCallbackRef.current = onVisibleMessagesChanged;
  const [newMessageCount, setNewMessageCount] = React.useState(0);
  const [isAwayFromLatest, setIsAwayFromLatest] = React.useState(false);
  const latestOutgoingMessageId = React.useMemo(
    () => messages.find(message => message.sentByCurrentUser)?.id,
    [messages],
  );
  const latestReadMessageId = React.useMemo(() => {
    if (!messages[0]?.sentByCurrentUser) return undefined;

    return messages.find(
      message =>
        message.sentByCurrentUser &&
        message.transfer?.status === MESSAGE_TRANSFER_STATUS.READ,
    )?.id;
  }, [messages]);
  const viewabilityConfig = React.useRef({
    viewAreaCoveragePercentThreshold:
      MESSAGE_LIST_CONFIG.VIEW_AREA_COVERAGE_PERCENT_THRESHOLD,
  }).current;
  const handleViewableItemsChanged = React.useRef(
    ({ viewableItems }: { viewableItems: MessageViewToken[] }) => {
      const visibleMessages = viewableItems
        .filter(token => token.isViewable && token.item)
        .map(token => token.item);
      visibleMessagesCallbackRef.current?.(visibleMessages);
    },
  ).current;

  React.useEffect(() => {
    const currentIds = new Set(messages.map(message => message.id));
    const previousIds = previousIdsRef.current;
    const previousLatestMessageId = previousLatestMessageIdRef.current;
    if (previousIds && !isAtBottomRef.current) {
      const previousLatestMessageIndex = previousLatestMessageId
        ? messages.findIndex(message => message.id === previousLatestMessageId)
        : 0;
      const receivedCount = messages
        .slice(0, Math.max(previousLatestMessageIndex, 0))
        .filter(
          message => !previousIds.has(message.id) && !message.sentByCurrentUser,
        ).length;
      if (receivedCount > 0) setNewMessageCount(count => count + receivedCount);
    }
    previousIdsRef.current = currentIds;
    previousLatestMessageIdRef.current = messages[0]?.id ?? null;
  }, [messages]);

  const handleScroll = React.useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const isAtBottom =
        event.nativeEvent.contentOffset.y <=
        MESSAGE_LIST_CONFIG.BOTTOM_OFFSET_THRESHOLD;
      isAtBottomRef.current = isAtBottom;
      setIsAwayFromLatest(!isAtBottom);
      if (isAtBottom) {
        setNewMessageCount(0);
      }
    },
    [],
  );

  const scrollToLatest = React.useCallback(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
    isAtBottomRef.current = true;
    setIsAwayFromLatest(false);
    setNewMessageCount(0);
  }, []);
  const renderItem: ListRenderItem<MessageResponse> = ({ item }) => {
    const isLatestOutgoing = item.id === latestOutgoingMessageId;
    return (
      <ChatMessageItem
        message={item}
        showDeliveryStatus={
          isLatestOutgoing &&
          item.transfer?.status !== MESSAGE_TRANSFER_STATUS.READ
        }
        showReadAvatar={item.id === latestReadMessageId}
        targetFullName={targetFullName}
        targetAvatarUrl={targetAvatarUrl}
      />
    );
  };

  if (loading) {
    return (
      <View style={listStyles.centeredState}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={i => i.id}
        inverted
        contentContainerStyle={styles.content}
        onEndReached={onLoadMore}
        onEndReachedThreshold={MESSAGE_LIST_CONFIG.END_REACHED_THRESHOLD}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.loadingMore}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : undefined
        }
      />
      {isAwayFromLatest ? (
        <Pressable
          style={styles.newMessageButton}
          accessibilityLabel={ACCESSIBILITY_LABELS.JUMP_TO_LATEST_MESSAGE}
          onPress={scrollToLatest}
        >
          <Text style={styles.newMessageText}>
            {newMessageCount > 0
              ? `${newMessageCount} ${
                  newMessageCount === 1
                    ? UI_TEXT.NEW_MESSAGE
                    : UI_TEXT.NEW_MESSAGES
                }`
              : UI_TEXT.JUMP_TO_LATEST}
          </Text>
          <ChevronDown color={colors.text} size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingTop: 12,
    paddingBottom: 6,
  },
  loadingMore: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newMessageButton: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.background,
    shadowColor: colors.text,
    shadowOpacity: 0.16,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  newMessageText: {
    color: colors.text,
    fontWeight: '700',
  },
});

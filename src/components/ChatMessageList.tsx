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
import {
  MESSAGE_LIST_CONFIG,
  MESSAGE_TRANSFER_STATUS,
} from '../constants/messages';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { ChevronDown } from 'lucide-react-native';
import MessageListSkeleton from './MessageListSkeleton';

type ChatMessageListProps = {
  messages: MessageResponse[];
  onLoadMore?: () => void;
  loadingMore?: boolean;
  loading?: boolean;
  onVisibleMessagesChanged?: (messages: MessageResponse[]) => void;
  targetFullName: string;
  targetAvatarUrl?: string | null;
  targetUserId?: string;
  targetOnline: boolean;
  onLoadNewer?: () => void;
  hasNewer?: boolean;
  loadingNewer?: boolean;
  onJumpToLatest?: () => Promise<void>;
  onLatestPositionChange?: (atLatest: boolean) => void;
  historyAnchor?: string;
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
  targetUserId,
  targetOnline,
  onLoadNewer,
  hasNewer,
  loadingNewer,
  onJumpToLatest,
  onLatestPositionChange,
  historyAnchor,
}: ChatMessageListProps) {
  const listRef = React.useRef<FlatList<MessageResponse>>(null);
  const previousIdsRef = React.useRef<Set<string> | null>(null);
  const previousLatestMessageIdRef = React.useRef<string | null>(null);
  const previousHistoryAnchorRef = React.useRef(historyAnchor);
  const isAtBottomRef = React.useRef(true);
  const visibleMessagesCallbackRef = React.useRef(onVisibleMessagesChanged);
  visibleMessagesCallbackRef.current = onVisibleMessagesChanged;
  const [newMessageCount, setNewMessageCount] = React.useState(0);
  const [isAwayFromLatest, setIsAwayFromLatest] = React.useState(false);
  const [showJumpToLatest, setShowJumpToLatest] = React.useState(false);
  const { latestOutgoingMessageId, latestReadMessageId } = React.useMemo(() => {
    let outgoingId: string | undefined;
    let readId: string | undefined;
    const showReadReceipt = Boolean(messages[0]?.sentByCurrentUser);
    for (const message of messages) {
      if (!message.sentByCurrentUser) continue;
      outgoingId ??= message.id;
      if (
        showReadReceipt &&
        message.transfer?.status === MESSAGE_TRANSFER_STATUS.READ
      )
        readId ??= message.id;
      if (outgoingId && (!showReadReceipt || readId)) break;
    }
    return { latestOutgoingMessageId: outgoingId, latestReadMessageId: readId };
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
    const previousIds = previousIdsRef.current;
    const previousLatestMessageId = previousLatestMessageIdRef.current;
    const isHistoryNavigation =
      previousHistoryAnchorRef.current !== historyAnchor;
    if (
      previousIds &&
      previousLatestMessageId === (messages[0]?.id ?? null) &&
      !isHistoryNavigation
    )
      return;
    if (previousIds && !isAtBottomRef.current && !isHistoryNavigation) {
      let receivedCount = 0;
      let previousHeadFound = false;
      for (const message of messages) {
        if (message.id === previousLatestMessageId) {
          previousHeadFound = true;
          break;
        }
        if (!previousIds.has(message.id) && !message.sentByCurrentUser)
          receivedCount += 1;
      }
      if (!previousHeadFound) receivedCount = 0;
      if (receivedCount > 0) setNewMessageCount(count => count + receivedCount);
    }
    previousIdsRef.current = new Set(messages.map(message => message.id));
    previousLatestMessageIdRef.current = messages[0]?.id ?? null;
    previousHistoryAnchorRef.current = historyAnchor;
  }, [messages, historyAnchor]);

  const handleScroll = React.useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const isAtBottom =
        event.nativeEvent.contentOffset.y <=
        MESSAGE_LIST_CONFIG.BOTTOM_OFFSET_THRESHOLD;
      isAtBottomRef.current = isAtBottom;
      setIsAwayFromLatest(!isAtBottom);
      setShowJumpToLatest(
        event.nativeEvent.contentOffset.y >=
          MESSAGE_LIST_CONFIG.JUMP_TO_LATEST_OFFSET_THRESHOLD,
      );
      if (isAtBottom) {
        setNewMessageCount(0);
      }
      onLatestPositionChange?.(isAtBottom && !hasNewer);
    },
    [hasNewer, onLatestPositionChange],
  );

  const scrollToLatest = React.useCallback(async () => {
    if (hasNewer) await onJumpToLatest?.();
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    isAtBottomRef.current = true;
    setIsAwayFromLatest(false);
    setShowJumpToLatest(false);
    setNewMessageCount(0);
    onLatestPositionChange?.(true);
  }, [hasNewer, onJumpToLatest, onLatestPositionChange]);
  const renderItem = React.useCallback<ListRenderItem<MessageResponse>>(
    ({ item }) => {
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
          targetUserId={targetUserId}
          targetOnline={targetOnline}
        />
      );
    },
    [
      latestOutgoingMessageId,
      latestReadMessageId,
      targetFullName,
      targetAvatarUrl,
      targetUserId,
      targetOnline,
    ],
  );

  if (loading) {
    return <MessageListSkeleton />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={i => i.clientMessageId ?? i.id}
        inverted
        maintainVisibleContentPosition={
          isAwayFromLatest || hasNewer ? { minIndexForVisible: 0 } : undefined
        }
        onContentSizeChange={() => {
          if (!isAwayFromLatest && !hasNewer)
            listRef.current?.scrollToOffset({ offset: 0, animated: false });
        }}
        onStartReached={onLoadNewer}
        onStartReachedThreshold={MESSAGE_LIST_CONFIG.END_REACHED_THRESHOLD}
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
        ListHeaderComponent={
          loadingNewer ? (
            <ActivityIndicator color={colors.primary} />
          ) : undefined
        }
      />
      {showJumpToLatest || hasNewer ? (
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

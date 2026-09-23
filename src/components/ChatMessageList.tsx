import React from 'react';
import {FlatList, View, StyleSheet, ListRenderItem} from 'react-native';
import ChatMessageItem from './ChatMessageItem';

type Message = {
  id: string;
  text: string;
  createdAt?: string;
  sender?: 'me' | 'other';
};

type Props = {
  messages: Message[];
  onLoadMore?: () => void;
  loadingMore?: boolean;
};

export default function ChatMessageList({messages, onLoadMore, loadingMore}: Props) {
  const renderItem: ListRenderItem<Message> = ({item}) => <ChatMessageItem message={item} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        renderItem={renderItem}
        keyExtractor={(i) => i.id}
        inverted
        contentContainerStyle={styles.content}
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={loadingMore ? <View style={styles.loadingMore} /> : undefined}
      />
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
  },
});

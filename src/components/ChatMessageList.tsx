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
};

export default function ChatMessageList({messages}: Props) {
  const renderItem: ListRenderItem<Message> = ({item}) => <ChatMessageItem message={item} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        renderItem={renderItem}
        keyExtractor={(i) => i.id}
        inverted
        contentContainerStyle={styles.content}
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
});

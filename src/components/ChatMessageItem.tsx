import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import { colors } from '../theme';

type Message = {
  id: string;
  text: string;
  createdAt?: string;
  sender?: 'me' | 'other';
};

type Props = {
  message: Message;
};

export default function ChatMessageItem({message}: Props) {
  const isMe = message.sender === 'me';
  return (
    <View style={[styles.row, isMe ? styles.rowRight : styles.rowLeft]}>
      <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleOther]}>
        <Text style={[styles.text, isMe ? styles.textMe : styles.textOther]}>{message.text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginVertical: 6,
    paddingHorizontal: 12,
  },
  rowLeft: {
    justifyContent: 'flex-start',
  },
  rowRight: {
    justifyContent: 'flex-end',
  },
  bubble: {
    maxWidth: '80%',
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
});

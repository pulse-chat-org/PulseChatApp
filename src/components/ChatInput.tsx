import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { SendHorizontal, X } from 'lucide-react-native';
import { useForm, Controller } from 'react-hook-form';
import type { ChatFormValues } from '../types/form';
import AppButton from './AppButton';
import { colors } from '../theme';
import { useChatReply } from '../contexts/ChatReplyContext';
import { CHAT_FORM } from '../constants/forms';
import { ACCESSIBILITY_LABELS, UI_TEXT } from '../constants/uiText';
import { PLATFORMS } from '../constants/platform';

type ChatInputProps = {
  onSend: (text: string) => void;
  onEdit: (messageId: string, text: string) => void;
};

export default function ChatInput({ onSend, onEdit }: ChatInputProps) {
  const {
    replyingToMessage,
    clearReplyMessage,
    editingMessage,
    clearEditMessage,
  } = useChatReply();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<ChatFormValues>({
    defaultValues: { message: editingMessage?.content ?? '' },
  });

  const submit = (data: ChatFormValues) => {
    const trimmed = (data.message || '').trim();
    if (!trimmed) return;
    if (editingMessage) {
      onEdit(editingMessage.id, trimmed);
      clearEditMessage();
    } else {
      onSend(trimmed);
    }
    reset();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === PLATFORMS.IOS ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <View style={styles.wrapper}>
        {(replyingToMessage || editingMessage) && (
          <View style={styles.replyPreview}>
            <View style={styles.replyAccent} />
            <View style={styles.replyContent}>
              <Text style={styles.replyLabel}>
                {editingMessage
                  ? UI_TEXT.EDITING_MESSAGE
                  : replyingToMessage?.sentByCurrentUser
                  ? UI_TEXT.REPLY_TO_SELF
                  : UI_TEXT.REPLY_TO_MESSAGE}
              </Text>
              <Text
                numberOfLines={2}
                ellipsizeMode="tail"
                style={styles.replyText}
              >
                {editingMessage?.content ?? replyingToMessage?.content}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                editingMessage
                  ? ACCESSIBILITY_LABELS.CANCEL_EDIT
                  : ACCESSIBILITY_LABELS.CANCEL_REPLY
              }
              hitSlop={10}
              onPress={editingMessage ? clearEditMessage : clearReplyMessage}
              style={styles.closeButton}
            >
              <X color={colors.text} size={20} />
            </Pressable>
          </View>
        )}
        <View style={styles.container}>
          <Controller
            control={control}
            name="message"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChange}
                placeholder={CHAT_FORM.PLACEHOLDER}
                placeholderTextColor={colors.textMuted}
                multiline
              />
            )}
          />
          <AppButton
            title={UI_TEXT.SEND}
            icon={SendHorizontal}
            compact
            style={styles.sendButton}
            onPress={() => handleSubmit(submit)()}
            accessibilityLabel={ACCESSIBILITY_LABELS.SEND_MESSAGE}
            disabled={!isDirty}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: 10,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.inputBackground,
    borderRadius: 20,
  },
  sendButton: {
    borderRadius: 20,
  },
  replyPreview: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 10,
    marginTop: 8,
    paddingVertical: 8,
    paddingRight: 8,
    backgroundColor: colors.inputBackground,
    borderRadius: 6,
    overflow: 'hidden',
  },
  replyAccent: {
    alignSelf: 'stretch',
    width: 3,
    backgroundColor: colors.primary,
  },
  replyContent: {
    flex: 1,
  },
  replyLabel: {
    marginBottom: 2,
    color: colors.primary,
    fontWeight: '700',
  },
  replyText: {
    color: colors.text,
    lineHeight: 18,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

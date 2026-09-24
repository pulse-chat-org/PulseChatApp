import React from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import type { ChatFormValues } from '../types/form';
import AppButton from './AppButton';
import { colors } from '../theme';

type Props = {
  onSend: (text: string) => void;
};

export default function ChatInput({ onSend }: Props) {
  const { control, handleSubmit, reset, formState: { errors, isValid } } = useForm<ChatFormValues>({
    defaultValues: { message: '' },
    mode: 'onChange',
  });

  const submit = (data: ChatFormValues) => {
    const trimmed = (data.message || '').trim();
    if (!trimmed) return;
    onSend(trimmed);
    reset();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <View style={styles.container}>
        <Controller
          control={control}
          name="message"
          rules={{ required: 'Message cannot be empty', minLength: { value: 1, message: 'Message cannot be empty' } }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              style={styles.input}
              value={value}
              onChangeText={onChange}
              placeholder="Type a message"
              multiline
            />
          )}
        />
        {errors.message && <Text style={styles.errorText}>{errors.message.message}</Text>}
        <AppButton
          title="Send"
          compact
          style={styles.sendButton}
          onPress={() => handleSubmit(submit)()}
          accessibilityLabel="Send message"
          disabled={!isValid}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.inputBackground,
    borderRadius: 20,
    marginRight: 8,
  },
  sendButton: {
    borderRadius: 20,
  },
  errorText: {
    color: colors.error,
    marginRight: 8,
    alignSelf: 'flex-start',
  },
});

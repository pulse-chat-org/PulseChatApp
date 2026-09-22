import React from 'react';
import { View, Pressable, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { TextInput } from 'react-native-gesture-handler';
import type { ChatFormValues } from '../types/form';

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
        <Pressable
          style={[styles.sendButton, !isValid && styles.sendButtonDisabled]}
          onPress={() => handleSubmit(submit)()}
          accessibilityLabel="Send message"
          disabled={!isValid}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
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
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f7f7f7',
    borderRadius: 20,
    marginRight: 8,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendText: {
    color: '#fff',
    fontWeight: '600',
  },
  errorText: {
    color: '#dc2626',
    marginRight: 8,
    alignSelf: 'flex-start',
  },
});

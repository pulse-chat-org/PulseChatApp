import { createContext, useContext } from 'react';
import type { MessageResponse } from '../types/response';

type ChatReplyContextValue = {
  replyingToMessage: MessageResponse | null;
  selectReplyMessage: (message: MessageResponse) => void;
  clearReplyMessage: () => void;
  editingMessage: MessageResponse | null;
  selectEditMessage: (message: MessageResponse) => void;
  clearEditMessage: () => void;
  deleteMessage: (message: MessageResponse) => void;
};

export const ChatReplyContext = createContext<ChatReplyContextValue | null>(
  null,
);

export function useChatReply() {
  const context = useContext(ChatReplyContext);

  if (!context) {
    throw new Error(
      'useChatReply must be used within ChatReplyContext.Provider',
    );
  }

  return context;
}

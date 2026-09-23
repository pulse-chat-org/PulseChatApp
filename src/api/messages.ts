import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { CONTENT_TYPES, HTTP_HEADERS } from '../constants/http';
import type { MessageCreateRequest } from '../types/request';
import type { MessagePageResponse, MessageResponse } from '../types/response';
import { authenticatedFetch, parseJsonResponse } from './client';

export async function getMessages({
  conversationId,
  cursor,
}: {
  conversationId: string;
  cursor?: string;
}): Promise<MessagePageResponse> {
  const query = new URLSearchParams({ size: '30' });
  if (cursor) query.set('cursor', cursor);
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}/${conversationId}/messages?${query}`,
  );
  return parseJsonResponse<MessagePageResponse>(response, 'Failed to fetch messages');
}

export async function createMessage(
  { conversationId, request }: { conversationId: string; request: MessageCreateRequest },
): Promise<MessageResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}/${conversationId}/messages`,
    {
      method: 'POST',
      headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
      body: JSON.stringify(request),
    },
  );
  return parseJsonResponse<MessageResponse>(response, 'Failed to send message');
}

export async function markConversationRead({
  conversationId,
  messageId,
}: {
  conversationId: string;
  messageId: string;
}): Promise<void> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}/${conversationId}/read?messageId=${messageId}`,
    { method: 'POST' },
  );
  if (!response.ok) throw new Error('Failed to mark conversation as read');
}

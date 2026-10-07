import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { CONTENT_TYPES, HTTP_HEADERS, HTTP_METHODS } from '../constants/http';
import { API_ERRORS } from '../constants/apiErrors';
import { MESSAGE_HISTORY, MESSAGE_PAGE_SIZE } from '../constants/messages';
import type { MessageCreateRequest } from '../types/request';
import type { MessagePageResponse, MessageResponse } from '../types/response';
import { authenticatedFetch, parseJsonResponse } from './client';

export async function getMessages({
  conversationId,
  cursor,
  newer,
  signal,
}: {
  conversationId: string;
  cursor?: string;
  newer?: boolean;
  signal?: AbortSignal;
}): Promise<MessagePageResponse> {
  const query = new URLSearchParams({
    [MESSAGE_HISTORY.SIZE_PARAM]: MESSAGE_PAGE_SIZE,
  });
  if (cursor) query.set(MESSAGE_HISTORY.CURSOR_PARAM, cursor);
  if (newer) query.set(MESSAGE_HISTORY.NEWER_PARAM, String(newer));
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}/${conversationId}/messages?${query}`,
    { signal },
  );
  return parseJsonResponse<MessagePageResponse>(
    response,
    API_ERRORS.MESSAGES_FETCH,
  );
}

export async function createMessage({
  conversationId,
  request,
}: {
  conversationId: string;
  request: MessageCreateRequest;
}): Promise<MessageResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}/${conversationId}/messages`,
    {
      method: HTTP_METHODS.POST,
      headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
      body: JSON.stringify(request),
    },
  );
  return parseJsonResponse<MessageResponse>(response, API_ERRORS.MESSAGE_SEND);
}

export async function markConversationRead({
  conversationId,
  messageId,
  version,
}: {
  conversationId: string;
  messageId: string;
  version: number;
}): Promise<void> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}/${conversationId}/read`,
    {
      method: HTTP_METHODS.POST,
      headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
      body: JSON.stringify({ messageId, version }),
    },
  );
  if (!response.ok) throw new Error(API_ERRORS.CONVERSATION_READ);
}

export async function markMessageDelivered({
  messageId,
  version,
}: {
  messageId: string;
  version: number;
}): Promise<void> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.MESSAGES}/${messageId}/delivered`,
    {
      method: HTTP_METHODS.POST,
      headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
      body: JSON.stringify({ version }),
    },
  );
  if (!response.ok) throw new Error(API_ERRORS.MESSAGE_DELIVERED);
}

export async function updateMessage({
  messageId,
  content,
}: {
  messageId: string;
  content: string;
}): Promise<MessageResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.MESSAGES}/${messageId}`,
    {
      method: HTTP_METHODS.PATCH,
      headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
      body: JSON.stringify({ content }),
    },
  );
  return parseJsonResponse<MessageResponse>(
    response,
    API_ERRORS.MESSAGE_UPDATE,
  );
}

export async function deleteMessage(
  messageId: string,
): Promise<MessageResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.MESSAGES}/${messageId}`,
    { method: HTTP_METHODS.DELETE },
  );
  return parseJsonResponse<MessageResponse>(
    response,
    API_ERRORS.MESSAGE_DELETE,
  );
}

export async function catchUpMessageDeliveries({
  signal,
}: {
  signal?: AbortSignal;
} = {}): Promise<void> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.MESSAGE_DELIVERY_CATCH_UP}`,
    {
      method: HTTP_METHODS.POST,
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(API_ERRORS.MESSAGE_DELIVERY_CATCH_UP);
  }
}

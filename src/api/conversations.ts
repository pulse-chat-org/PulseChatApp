import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import type { ConversationResponse } from '../types/response';
import { authenticatedFetch, parseJsonResponse } from './client';
import { API_ERRORS } from '../constants/apiErrors';
import { HTTP_METHODS } from '../constants/http';

export async function getConversations(
  signal?: AbortSignal,
): Promise<ConversationResponse[]> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}`,
    { signal },
  );
  return parseJsonResponse<ConversationResponse[]>(
    response,
    API_ERRORS.CONVERSATIONS_FETCH,
  );
}

export async function getConversationById(
  conversationId: string,
  signal?: AbortSignal,
): Promise<ConversationResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}/${conversationId}`,
    { signal },
  );
  return parseJsonResponse<ConversationResponse>(
    response,
    API_ERRORS.CONVERSATION_OPEN,
  );
}

export async function getOrCreateDirectConversation(
  contactId: string,
): Promise<ConversationResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}/direct/${contactId}`,
    { method: HTTP_METHODS.POST },
  );
  return parseJsonResponse<ConversationResponse>(
    response,
    API_ERRORS.CONVERSATION_OPEN,
  );
}

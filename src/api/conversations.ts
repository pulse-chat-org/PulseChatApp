import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import type { ConversationResponse } from '../types/response';
import { authenticatedFetch, parseJsonResponse } from './client';

export async function getConversations(): Promise<ConversationResponse[]> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}`,
  );
  return parseJsonResponse<ConversationResponse[]>(response, 'Failed to fetch conversations');
}

export async function getOrCreateDirectConversation(
  contactId: string,
): Promise<ConversationResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}/direct/${contactId}`,
    { method: 'POST' },
  );
  return parseJsonResponse<ConversationResponse>(response, 'Failed to open conversation');
}

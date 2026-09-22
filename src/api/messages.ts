import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { CONTENT_TYPES, HTTP_HEADERS } from '../constants/http';
import type { MessageCreateRequest } from '../types/request';
import type { MessageResponse } from '../types/response';
import { authenticatedFetch, parseJsonResponse } from './client';

export async function getMessages(): Promise<MessageResponse[]> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.MESSAGES}`,
  );
  return parseJsonResponse<MessageResponse[]>(response, 'Failed to fetch messages');
}

export async function createMessage(
  request: MessageCreateRequest,
): Promise<MessageResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.MESSAGES}`,
    {
      method: 'POST',
      headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
      body: JSON.stringify(request),
    },
  );
  return parseJsonResponse<MessageResponse>(response, 'Failed to send message');
}

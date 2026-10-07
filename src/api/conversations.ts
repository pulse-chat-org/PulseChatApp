import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import type {
  ConversationResponse,
  CursorPageResponse,
  SearchPageResponse,
} from '../types/response';
import { authenticatedFetch, parseJsonResponse } from './client';
import { API_ERRORS } from '../constants/apiErrors';
import { HTTP_METHODS } from '../constants/http';
import { SEARCH_CONFIG, SEARCH_QUERY_PARAMS } from '../constants/search';
import { LIST_PAGINATION } from '../constants/pagination';

export async function getConversations(
  cursor?: string,
  signal?: AbortSignal,
  newer = false,
): Promise<CursorPageResponse<ConversationResponse>> {
  const params = new URLSearchParams({
    [LIST_PAGINATION.SIZE_PARAM]: String(LIST_PAGINATION.PAGE_SIZE),
  });
  if (cursor) params.set(LIST_PAGINATION.CURSOR_PARAM, cursor);
  if (newer) params.set(LIST_PAGINATION.NEWER_PARAM, String(newer));
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATIONS}?${params}`,
    { signal },
  );
  return parseJsonResponse<CursorPageResponse<ConversationResponse>>(
    response,
    API_ERRORS.CONVERSATIONS_FETCH,
  );
}

export async function searchConversations(
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<SearchPageResponse<ConversationResponse>> {
  const params = `${SEARCH_QUERY_PARAMS.QUERY}=${encodeURIComponent(query)}&${
    SEARCH_QUERY_PARAMS.PAGE
  }=${page}&${SEARCH_QUERY_PARAMS.SIZE}=${SEARCH_CONFIG.PAGE_SIZE}`;
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONVERSATION_SEARCH}?${params}`,
    { signal },
  );
  return parseJsonResponse<SearchPageResponse<ConversationResponse>>(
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

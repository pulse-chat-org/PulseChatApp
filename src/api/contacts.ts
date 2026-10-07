import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import type {
  ContactRecommendationResponse,
  ContactRelationshipResponse,
  ContactResponse,
  CursorPageResponse,
  SearchPageResponse,
} from '../types/response';
import { authenticatedFetch, parseJsonResponse } from './client';
import { API_ERRORS } from '../constants/apiErrors';
import { CONTENT_TYPES, HTTP_HEADERS, HTTP_METHODS } from '../constants/http';
import { SEARCH_CONFIG, SEARCH_QUERY_PARAMS } from '../constants/search';
import { LIST_PAGINATION } from '../constants/pagination';

export async function getContacts(
  cursor?: string,
  signal?: AbortSignal,
  newer = false,
): Promise<CursorPageResponse<ContactResponse>> {
  const params = new URLSearchParams({
    [LIST_PAGINATION.SIZE_PARAM]: String(LIST_PAGINATION.PAGE_SIZE),
  });
  if (cursor) params.set(LIST_PAGINATION.CURSOR_PARAM, cursor);
  if (newer) params.set(LIST_PAGINATION.NEWER_PARAM, String(newer));
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONTACTS}?${params}`,
    { signal },
  );
  return parseJsonResponse<CursorPageResponse<ContactResponse>>(
    response,
    API_ERRORS.CONTACTS_FETCH,
  );
}

export async function getContactRelationship(
  userId: string,
  signal?: AbortSignal,
): Promise<ContactRelationshipResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONTACT_RELATIONSHIP}/${userId}`,
    { signal },
  );
  return parseJsonResponse<ContactRelationshipResponse>(
    response,
    API_ERRORS.CONTACTS_FETCH,
  );
}

export async function searchContacts(
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<SearchPageResponse<ContactResponse>> {
  const params = `${SEARCH_QUERY_PARAMS.QUERY}=${encodeURIComponent(query)}&${
    SEARCH_QUERY_PARAMS.PAGE
  }=${page}&${SEARCH_QUERY_PARAMS.SIZE}=${SEARCH_CONFIG.PAGE_SIZE}`;
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONTACT_SEARCH}?${params}`,
    { signal },
  );
  return parseJsonResponse<SearchPageResponse<ContactResponse>>(
    response,
    API_ERRORS.CONTACTS_FETCH,
  );
}

export async function getContactRecommendations(
  signal?: AbortSignal,
): Promise<ContactRecommendationResponse[]> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONTACT_RECOMMENDATIONS}`,
    { signal },
  );
  return parseJsonResponse<ContactRecommendationResponse[]>(
    response,
    API_ERRORS.CONTACT_RECOMMENDATIONS_FETCH,
  );
}

export async function addContact(userId: string): Promise<ContactResponse[]> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONTACTS}`,
    {
      method: HTTP_METHODS.POST,
      headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
      body: JSON.stringify({ userIds: [userId] }),
    },
  );
  return parseJsonResponse<ContactResponse[]>(response, API_ERRORS.CONTACT_ADD);
}

export async function removeContact(contactId: string): Promise<void> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONTACTS}/${contactId}`,
    { method: HTTP_METHODS.DELETE },
  );

  if (!response.ok) {
    throw new Error(`${API_ERRORS.CONTACT_REMOVE}: ${response.status}`);
  }
}

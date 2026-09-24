import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import type { ContactResponse } from '../types/response';
import { authenticatedFetch, parseJsonResponse } from './client';
import { API_ERRORS } from '../constants/apiErrors';

export async function getContacts(
  signal?: AbortSignal,
): Promise<ContactResponse[]> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONTACTS}`,
    { signal },
  );
  return parseJsonResponse<ContactResponse[]>(
    response,
    API_ERRORS.CONTACTS_FETCH,
  );
}

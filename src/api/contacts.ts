import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import type { ContactResponse } from '../types/response';
import { authenticatedFetch, parseJsonResponse } from './client';

export async function getContacts(): Promise<ContactResponse[]> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CONTACTS}`,
  );
  return parseJsonResponse<ContactResponse[]>(response, 'Failed to fetch contacts');
}

import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { API_ERRORS } from '../constants/apiErrors';
import type {
  PublicUserProfileResponse,
  UserProfileResponse,
  UserPresenceResponse,
} from '../types/response';
import type { UserProfileUpdateRequest } from '../types/request/userProfile';
import { authenticatedFetch, parseJsonResponse } from './client';
import { PRESENCE_CONFIG } from '../constants/presence';

export async function getUserPresence(
  userIds: string[],
  signal?: AbortSignal,
): Promise<UserPresenceResponse[]> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.USER_PRESENCE}?${
      PRESENCE_CONFIG.USER_IDS_PARAM
    }=${encodeURIComponent(userIds.join(','))}`,
    { signal },
  );
  return parseJsonResponse<UserPresenceResponse[]>(
    response,
    API_ERRORS.USER_PROFILE_FETCH,
  );
}

export async function getCurrentUserProfile(
  signal?: AbortSignal,
): Promise<UserProfileResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CURRENT_USER_PROFILE}`,
    { signal },
  );
  return parseJsonResponse<UserProfileResponse>(
    response,
    API_ERRORS.USER_PROFILE_FETCH,
  );
}

export async function updateCurrentUserProfile(
  request: UserProfileUpdateRequest,
): Promise<UserProfileResponse> {
  const body = new FormData();

  if (request.firstName !== undefined) {
    body.append('firstName', request.firstName);
  }
  if (request.lastName !== undefined) {
    body.append('lastName', request.lastName);
  }
  if (request.phoneNumber !== undefined) {
    body.append('phoneNumber', request.phoneNumber);
  }
  if (request.avatar) {
    body.append('avatar', request.avatar as unknown as Blob);
  }

  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.CURRENT_USER_PROFILE}`,
    { method: 'PATCH', body },
  );

  return parseJsonResponse<UserProfileResponse>(
    response,
    API_ERRORS.USER_PROFILE_UPDATE,
  );
}

export async function getPublicUserProfile(
  userId: string,
  signal?: AbortSignal,
): Promise<PublicUserProfileResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.USERS}/${userId}`,
    { signal },
  );
  return parseJsonResponse<PublicUserProfileResponse>(
    response,
    API_ERRORS.USER_PROFILE_FETCH,
  );
}

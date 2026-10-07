import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { authenticatedFetch, parseJsonResponse } from './client';
import { API_ERRORS } from '../constants/apiErrors';
import { CONTENT_TYPES, HTTP_HEADERS, HTTP_METHODS } from '../constants/http';
import { PLATFORMS } from '../constants/platform';

export type RegisterDeviceRequest = {
  appInstanceId: string;
  deviceName?: string;
  platform: (typeof PLATFORMS)[keyof typeof PLATFORMS];
  fcmToken: string;
};

export type DeviceResponse = {
  id: string;
  appInstanceId: string;
  deviceName: string | null;
  platform: string;
  enabled: boolean;
};

export async function registerDevice(
  request: RegisterDeviceRequest,
): Promise<DeviceResponse> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.DEVICES}`,
    {
      method: HTTP_METHODS.POST,
      headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
      body: JSON.stringify(request),
    },
  );

  return parseJsonResponse(response, API_ERRORS.DEVICE_REGISTER);
}

export async function unregisterDevice(deviceId: string): Promise<void> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.DEVICES}/${deviceId}`,
    { method: HTTP_METHODS.DELETE },
  );

  if (!response.ok) {
    throw new Error(`${API_ERRORS.DEVICE_UNREGISTER}: ${response.status}`);
  }
}

export async function updateDevicePresence(
  appInstanceId: string,
): Promise<void> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.DEVICES}/${encodeURIComponent(
      appInstanceId,
    )}/presence`,
    { method: HTTP_METHODS.POST },
  );

  if (!response.ok) {
    throw new Error(`${API_ERRORS.DEVICE_PRESENCE}: ${response.status}`);
  }
}

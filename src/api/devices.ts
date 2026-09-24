import { BACKEND_URL } from '../config';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { authenticatedFetch, parseJsonResponse } from './client';

export type RegisterDeviceRequest = {
  appInstanceId: string;
  deviceName?: string;
  platform: 'android' | 'ios';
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
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    },
  );

  return parseJsonResponse(response, 'Failed to register device');
}

export async function unregisterDevice(deviceId: string): Promise<void> {
  const response = await authenticatedFetch(
    `${BACKEND_URL}${API_ENDPOINTS.DEVICES}/${deviceId}`,
    { method: 'DELETE' },
  );

  if (!response.ok) {
    throw new Error(`Failed to unregister device: ${response.status}`);
  }
}

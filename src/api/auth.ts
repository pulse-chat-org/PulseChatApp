import { loginOnBackend, registerOnBackend } from '../config';
import { logout } from '../security';
import type { AuthLoginRequest, AuthRegisterRequest } from '../types/request';
import type { AuthTokensResponse } from '../types/response';

export function login(request: AuthLoginRequest): Promise<AuthTokensResponse> {
  return loginOnBackend(request.username, request.password);
}

export function register(
  request: AuthRegisterRequest,
): Promise<AuthTokensResponse> {
  return registerOnBackend(
    request.email,
    request.password,
    request.username,
    request.firstName,
    request.lastName,
  );
}

export async function logoutCurrentUser(): Promise<void> {
  await logout();
}

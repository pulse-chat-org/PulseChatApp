import { authFetch, storeIdToken } from '../config';
import { readTokens } from '../security';

export async function authenticatedFetch(
  input: RequestInfo,
  init?: RequestInit,
): Promise<Response> {
  const tokens = await readTokens();
  if (!tokens?.idToken) {
    throw new Error('No authentication token found');
  }

  storeIdToken(tokens.idToken);
  return authFetch(input, init);
}

export async function parseJsonResponse<T>(
  response: Response,
  errorMessage: string,
): Promise<T> {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${errorMessage}: ${response.status} ${body}`);
  }

  return (await response.json()) as T;
}

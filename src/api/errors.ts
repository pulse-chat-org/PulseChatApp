import { API_ERROR_NAMES, API_ERRORS } from '../constants/apiErrors';

export class SessionExpiredError extends Error {
  constructor() {
    super(API_ERRORS.SESSION_EXPIRED);
    this.name = API_ERROR_NAMES.SESSION_EXPIRED;
  }
}

export function isSessionExpiredError(
  error: unknown,
): error is SessionExpiredError {
  return (
    error instanceof SessionExpiredError ||
    (error instanceof Error && error.name === API_ERROR_NAMES.SESSION_EXPIRED)
  );
}

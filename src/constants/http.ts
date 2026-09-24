export const HTTP_HEADERS = {
  AUTHORIZATION: 'Authorization',
  CONTENT_TYPE: 'Content-Type',
} as const;

export const CONTENT_TYPES = {
  JSON: 'application/json',
} as const;

export const HTTP_METHODS = {
  POST: 'POST',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
} as const;

export const HTTP_STATUS = {
  UNAUTHORIZED: 401,
} as const;

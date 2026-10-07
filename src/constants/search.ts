export const SEARCH_CONFIG = {
  DEBOUNCE_MS: 300,
  PAGE_SIZE: 20,
  INITIAL_PAGE: 0,
  MAX_CACHED_PAGES: 5,
  END_REACHED_THRESHOLD: 0.4,
} as const;

export const SEARCH_QUERY_PARAMS = {
  QUERY: 'q',
  PAGE: 'page',
  SIZE: 'size',
} as const;

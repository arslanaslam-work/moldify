export const APP_NAME = 'Moldify';

export const API_URL = import.meta.env.VITE_API_URL || '/api';

export const TOKEN_KEY = 'moldify_token';

// Path of a store's public page inside this app (built in Stage 6)
export const storePath = (slug) => `/store/${slug}`;
export const storeUrl = (slug) =>
  `${typeof window !== 'undefined' ? window.location.host : 'moldify.app'}${storePath(slug)}`;

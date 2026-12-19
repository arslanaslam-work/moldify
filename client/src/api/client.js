// One place for all HTTP calls to the backend.
// Adds the JWT automatically and turns error responses into thrown errors.
import { API_URL } from '../utils/constants';
import { getToken, clearToken } from '../utils/storage';

// Fired when the server rejects our token (expired, or password changed).
// AuthContext listens for it and logs the user out.
export const SESSION_EXPIRED_EVENT = 'moldify:session-expired';

export class ApiRequestError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const token = getToken();
  const isFormData = body instanceof FormData;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(!isFormData && body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiRequestError('Can’t reach the server. Check your connection and try again.', 0);
  }

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && token) {
    clearToken();
    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT, { detail: data.message }));
  }

  if (!res.ok) {
    throw new ApiRequestError(data.message || 'Request failed', res.status, data.details);
  }
  return data;
}

const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

export default api;

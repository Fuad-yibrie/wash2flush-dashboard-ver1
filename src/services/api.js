/**
 * Lightweight Fetch wrapper with AbortController timeout,
 * explicit error types, and JSON shape validation.
 */

export const API_ERROR_TYPES = {
  TIMEOUT: 'TIMEOUT',
  NETWORK: 'NETWORK',
  HTTP_ERROR: 'HTTP_ERROR',
  BAD_RESPONSE: 'BAD_RESPONSE',
};

export class ApiError extends Error {
  constructor(type, message, status = null) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.status = status;
  }
}

/**
 * In development, requests use relative `/api/...` paths so Vite's dev proxy
 * forwards them to `VITE_ESP32_BASE_URL` without CORS issues.
 * In production (served directly by the ESP32), requests are same-origin.
 */
function buildUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized;
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body = undefined,
    timeoutMs = 3000,
    validate = null,
  } = options;

  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      cache: 'no-store',
    });
  } catch (err) {
    clearTimeout(timerId);
    if (err && err.name === 'AbortError') {
      throw new ApiError(API_ERROR_TYPES.TIMEOUT, `Request timed out after ${timeoutMs}ms`);
    }
    throw new ApiError(
      API_ERROR_TYPES.NETWORK,
      err?.message || 'Network error while contacting ESP32'
    );
  }

  clearTimeout(timerId);

  if (!response.ok) {
    throw new ApiError(
      API_ERROR_TYPES.HTTP_ERROR,
      `ESP32 returned HTTP ${response.status}`,
      response.status
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(API_ERROR_TYPES.BAD_RESPONSE, 'ESP32 returned invalid JSON');
  }

  if (!data || typeof data !== 'object') {
    throw new ApiError(API_ERROR_TYPES.BAD_RESPONSE, 'ESP32 response is not an object');
  }

  if (typeof validate === 'function' && !validate(data)) {
    throw new ApiError(
      API_ERROR_TYPES.BAD_RESPONSE,
      'ESP32 response failed schema validation'
    );
  }

  return data;
}

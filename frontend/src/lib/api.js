/** All HTTP details live here; UI components only deal with data and states. */
export class ApiError extends Error {
  constructor(message, status = 0, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { Accept: 'application/json', ...options.headers },
  });
  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      body?.detail || body?.title || 'Something went wrong. Please try again.',
      response.status,
      body?.errors || {},
    );
  }
  if (!body) throw new ApiError('The server returned an unexpected response.', response.status);
  return body;
}

export function getPortfolio(signal) {
  return request('/api/portfolio', { signal });
}

export function sendContact(values, signal) {
  return request('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
    signal,
  });
}

/** Optional links are never rendered as dead '#' links. */
export function safeWebUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const parsed = new URL(value);
    return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}

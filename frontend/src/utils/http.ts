/// <reference types="vite/client" />

export const apiFetch = async (url: string, init: RequestInit = {}, component = 'Unknown') => {
  const method = (init.method || 'GET').toUpperCase();
  const isDevelopment = import.meta.env.MODE === 'development';
  try {
    const response = await fetch(url, init);
    if (!response.ok && isDevelopment) {
      console.warn(`[API:${component}] ${method} ${url} -> HTTP ${response.status}`);
    }
    return response;
  } catch (error) {
    if (isDevelopment) {
      console.error(`[API:${component}] ${method} ${url} -> network error`, error);
    }
    throw error;
  }
};

export const safeJson = async <T = any>(response: Response, context: string): Promise<T> => {
  const contentType = response.headers.get('content-type') || '';

  if (!contentType.toLowerCase().includes('application/json')) {
    const bodyText = await response.text().catch(() => '');
    const preview = bodyText.slice(0, 180).replace(/\s+/g, ' ').trim();
    throw new Error(
      `${context}: expected application/json but received ${contentType || 'unknown content-type'}${preview ? `; body: ${preview}` : ''}`
    );
  }

  return response.json() as Promise<T>;
};

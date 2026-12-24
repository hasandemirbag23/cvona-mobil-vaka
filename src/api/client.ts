import { API_BASE_URL } from './baseUrl';
import { ApiError, ConnectionError } from './errors';

const TIMEOUT_MS = 8000;

/**
 * `signal`, sonucu artık gerekmeyen isteği iptal eder. Bu durumda hata olduğu gibi
 * iletilir; bağlantı hatası sayılmaz.
 */
export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeout = setTimeout(abort, TIMEOUT_MS);
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, { signal: controller.signal });
    const body = await response.json();
    if (!response.ok) throw new ApiError(response.status, body.message);
    return body;
  } catch (error) {
    if (error instanceof ApiError || signal?.aborted) throw error;
    throw new ConnectionError();
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
}

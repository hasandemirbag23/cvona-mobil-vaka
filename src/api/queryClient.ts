import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './errors';

const MAX_RETRIES = 2;

/**
 * Yalnızca geçici sunucu hatalarını (5xx) yeniden dener. 410 gibi cevaplar kesindir;
 * bağlantı yoksa da kullanıcı mesajı beklemeden görmelidir.
 */
export function shouldRetry(failureCount: number, error: Error): boolean {
  return error instanceof ApiError && error.status >= 500 && failureCount < MAX_RETRIES;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: shouldRetry, retryDelay: 500 },
  },
});

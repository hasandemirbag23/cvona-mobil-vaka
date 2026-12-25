import { useQuery } from '@tanstack/react-query';

import { fetchCities } from '@/api/jobs';

const RETRY_INTERVAL_MS = 5000;

/**
 * Şehirler yüklenemezse ana ekranda filtre eksik kalır ve orada ayrı bir "Tekrar dene"
 * yoktur. Bu yüzden şehirler gelene kadar istek aralıklarla kendiliğinden yinelenir.
 */
export function useCities() {
  const { data, isFetched, refetch } = useQuery({
    queryKey: ['cities'],
    queryFn: ({ signal }) => fetchCities(signal),
    staleTime: Infinity,
    refetchInterval: ({ state }) => (state.status === 'error' ? RETRY_INTERVAL_MS : false),
  });

  // `isError` her yeni denemede bir an kapanır; hata mesajı yanıp sönmesin diye kullanılmaz.
  return { data, isError: isFetched && !data, refetch };
}

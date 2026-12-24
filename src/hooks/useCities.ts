import { useQuery } from '@tanstack/react-query';

import { fetchCities } from '@/api/jobs';

export function useCities() {
  return useQuery({
    queryKey: ['cities'],
    queryFn: ({ signal }) => fetchCities(signal),
    staleTime: Infinity,
  });
}

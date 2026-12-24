import { queryOptions, useQuery } from '@tanstack/react-query';

import { isJobClosedError } from '@/api/errors';
import { fetchJob } from '@/api/jobs';
import type { Job } from '@/api/types';
import { toSummary, useFavorites } from '@/store/favorites';

/** İlanı getirir; ilan favorilerdeyse telefondaki kaydı da güncel tutar. */
async function fetchJobAndUpdateFavorite(id: number, signal: AbortSignal): Promise<Job> {
  const { updateFavorite } = useFavorites.getState();
  try {
    const job = await fetchJob(id, signal);
    updateFavorite(id, { job: toSummary(job), isClosed: false });
    return job;
  } catch (error) {
    // Yalnızca 410 ilanın kapandığını gösterir; bağlantı veya sunucu hatası göstermez.
    if (isJobClosedError(error)) updateFavorite(id, { isClosed: true });
    throw error;
  }
}

export function jobQueryOptions(id: number) {
  return queryOptions({
    queryKey: ['job', id],
    queryFn: ({ signal }) => fetchJobAndUpdateFavorite(id, signal),
  });
}

export function useJob(id: number) {
  return useQuery(jobQueryOptions(id));
}

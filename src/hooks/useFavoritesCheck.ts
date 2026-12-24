import { useQueries, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import { ConnectionError } from '@/api/errors';
import type { Job } from '@/api/types';

import { jobQueryOptions } from './useJob';

const hasConnectionError = (results: UseQueryResult<Job>[]) =>
  results.some(({ error }) => error instanceof ConnectionError);

/**
 * Favoriler ekranı her açıldığında ilanların hâlâ yayında olup olmadığını sorar.
 * Sonuçlar favori kaydına yazılır, ekran da oradan okur.
 */
export function useFavoritesCheck(ids: number[]) {
  const queryClient = useQueryClient();
  const isOffline = useQueries({
    queries: ids.map(jobQueryOptions),
    combine: hasConnectionError,
    subscribed: useIsFocused(),
  });

  const recheck = () => queryClient.refetchQueries({ queryKey: ['job'], type: 'active' });

  return { isOffline, recheck };
}

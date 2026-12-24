import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { useMemo } from 'react';

import { fetchJobs } from '@/api/jobs';
import type { JobFilters, JobsPage, JobSummary } from '@/api/types';

const STALE_TIME_MS = 60_000;

/**
 * Liste kaydırılırken bir ilan kapanırsa sayfalar kayar ve aynı ilan iki sayfada
 * birden gelebilir. Tekrarlar listede anahtar çakışmasına yol açmasın diye ayıklanır.
 */
function mergePages(pages: JobsPage[]): JobSummary[] {
  const jobsById = new Map(pages.flatMap((page) => page.items).map((job) => [job.id, job]));
  return [...jobsById.values()];
}

/**
 * Filtreler sorgu anahtarının parçasıdır: eski bir aramanın geç gelen cevabı yeni
 * aramanın sonucunun yerine geçemez, `signal` de eski isteği iptal eder.
 */
export function useJobs(filters: JobFilters) {
  const queryClient = useQueryClient();
  const queryKey = ['jobs', filters];

  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => fetchJobs(filters, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    staleTime: STALE_TIME_MS,
  });

  const pages = query.data?.pages;
  const jobs = useMemo(() => mergePages(pages ?? []), [pages]);

  /** Yalnızca ilk sayfayı yeniler; yoksa yüklenmiş bütün sayfalar baştan istenir. */
  function refresh() {
    queryClient.setQueryData<InfiniteData<JobsPage, number>>(queryKey, (data) =>
      data && { pages: data.pages.slice(0, 1), pageParams: data.pageParams.slice(0, 1) },
    );
    return query.refetch();
  }

  function getCountLabel(): string | undefined {
    if (!pages) return undefined;
    if (!filters.workType) return `${pages[0].totalCount} ilan`;
    // API'nin toplamı çalışma şeklini hesaba katmaz; kesin sayı liste bitince bilinir.
    return query.hasNextPage ? `${jobs.length}+ ilan` : `${jobs.length} ilan`;
  }

  return { ...query, jobs, countLabel: getCountLabel(), refresh };
}

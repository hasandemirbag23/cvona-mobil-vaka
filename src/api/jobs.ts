import { getJson } from './client';
import type { Job, JobFilters, JobsPage, JobSummary } from './types';

const PAGE_SIZE = 20;
/** API'nin tek istekte verdiği en fazla ilan. */
const MAX_PAGE_SIZE = 50;

export function fetchJobs(filters: JobFilters, page: number, signal?: AbortSignal) {
  if (filters.workType) return fetchJobsByWorkType(filters, page, signal);
  return fetchPage(filters, page, PAGE_SIZE, signal);
}

/**
 * API çalışma şekline göre süzemez. Listeyi dolduracak kadar uygun ilan bulunana dek
 * büyük sayfalar sırayla istenir ve burada süzülür.
 */
async function fetchJobsByWorkType(
  filters: JobFilters,
  firstPage: number,
  signal?: AbortSignal,
): Promise<JobsPage> {
  const items: JobSummary[] = [];
  let page = firstPage;
  while (true) {
    const result = await fetchPage(filters, page, MAX_PAGE_SIZE, signal);
    items.push(...result.items.filter((job) => job.workType === filters.workType));
    if (items.length >= PAGE_SIZE || !result.hasNext) return { ...result, items };
    page += 1;
  }
}

function fetchPage({ search, city }: JobFilters, page: number, pageSize: number, signal?: AbortSignal) {
  const params = [`page=${page}`, `pageSize=${pageSize}`];
  if (search) params.push(`search=${encodeURIComponent(search)}`);
  if (city) params.push(`city=${encodeURIComponent(city)}`);
  return getJson<JobsPage>(`/api/jobs?${params.join('&')}`, signal);
}

export function fetchJob(id: number, signal?: AbortSignal) {
  return getJson<Job>(`/api/jobs/${id}`, signal);
}

export function fetchCities(signal?: AbortSignal) {
  return getJson<string[]>('/api/cities', signal);
}

import { getJson } from './client';
import type { Job, JobFilters, JobsPage } from './types';

const PAGE_SIZE = 20;

export function fetchJobs(filters: JobFilters, page: number, signal?: AbortSignal) {
  const params = [`page=${page}`, `pageSize=${PAGE_SIZE}`];
  if (filters.search) params.push(`search=${encodeURIComponent(filters.search)}`);
  if (filters.city) params.push(`city=${encodeURIComponent(filters.city)}`);
  return getJson<JobsPage>(`/api/jobs?${params.join('&')}`, signal);
}

export function fetchJob(id: number, signal?: AbortSignal) {
  return getJson<Job>(`/api/jobs/${id}`, signal);
}

export function fetchCities(signal?: AbortSignal) {
  return getJson<string[]>('/api/cities', signal);
}

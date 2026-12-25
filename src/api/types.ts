export type SalaryRange = { min: number; max: number };

export type JobSummary = {
  id: number;
  title: string;
  company: string;
  city: string;
  workType: string;
  postedAt: string;
  salaryRange: SalaryRange | null;
};

export type Job = JobSummary & {
  description: string;
  requirements: string[];
};

/** Liste yalnızca özeti verir; açıklama ve nitelikler ilan detayıyla gelir. */
export const hasDetails = (job: JobSummary | Job): job is Job => 'description' in job;

export type JobsPage = {
  items: JobSummary[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNext: boolean;
};

/** API'de çalışma şekillerini veren bir adres yok; ilanlarda geçen değerler bunlar. */
export const WORK_TYPES = ['Tam zamanlı', 'Yarı zamanlı', 'Staj'] as const;
export type WorkType = (typeof WORK_TYPES)[number];

export type JobFilters = {
  search: string;
  city: string | null;
  workType: WorkType | null;
};

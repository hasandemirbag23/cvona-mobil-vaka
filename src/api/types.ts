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

export type JobsPage = {
  items: JobSummary[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNext: boolean;
};

export type JobFilters = {
  search: string;
  city: string | null;
};

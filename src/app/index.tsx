import { JobList } from '@/components/JobList';
import { useJobs } from '@/hooks/useJobs';

export default function JobsScreen() {
  const query = useJobs({ search: '', city: null });

  return <JobList query={query} onScroll={() => {}} />;
}

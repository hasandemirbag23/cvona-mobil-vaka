import { JobList } from '@/components/JobList';

export default function JobsScreen() {
  return <JobList filters={{ search: '', city: null }} />;
}

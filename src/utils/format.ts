import type { SalaryRange } from '@/api/types';

const numberFormat = new Intl.NumberFormat('tr-TR');
const dateFormat = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatSalary({ min, max }: SalaryRange): string {
  return `${numberFormat.format(min)} – ${numberFormat.format(max)} TL`;
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}

import type { JobFilters } from '@/api/types';

import { StatusView } from './StatusView';

type Props = { filters: JobFilters; onClearFilters: () => void };

function getMessage({ search, city, workType }: JobFilters): string {
  const chosen = [city, workType].filter(Boolean).join(', ');
  if (search && chosen) return `“${search}” ile eşleşen ilan yok. Seçili filtre: ${chosen}.`;
  if (search) return `“${search}” ile eşleşen ilan yok. Daha kısa yazmayı veya ş, ğ, ç gibi harfleri kullanmayı dene.`;
  if (chosen) return `Seçtiğin filtreye uyan ilan yok: ${chosen}.`;
  return 'Şu anda yayında ilan yok.';
}

export function NoJobsView({ filters, onClearFilters }: Props) {
  const hasFilter = filters.city !== null || filters.workType !== null;
  return (
    <StatusView
      icon="search-off"
      title="İlan bulunamadı"
      message={getMessage(filters)}
      action={hasFilter ? { label: 'Filtreleri kaldır', onPress: onClearFilters } : undefined}
    />
  );
}

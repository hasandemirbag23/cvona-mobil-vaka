import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { WorkType } from '@/api/types';
import { CityTabs } from '@/components/CityTabs';
import { HEADER_COLLAPSE_DISTANCE, JobsHeader } from '@/components/JobsHeader';
import { JobList } from '@/components/JobList';
import { JobListSkeleton } from '@/components/JobListSkeleton';
import { SearchInput } from '@/components/SearchInput';
import { WorkTypeFilter } from '@/components/WorkTypeFilter';
import { useCollapsibleHeader } from '@/hooks/useCollapsibleHeader';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useJobs } from '@/hooks/useJobs';
import { useMyCities } from '@/hooks/useMyCities';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/layout';
import { separateCity } from '@/utils/search';

const SEARCH_DELAY_MS = 400;

export default function JobsScreen() {
  const [searchText, setSearchText] = useState('');
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [workType, setWorkType] = useState<WorkType | null>(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const header = useCollapsibleHeader(HEADER_COLLAPSE_DISTANCE);

  const typedSearch = searchText.trim();
  const search = useDebouncedValue(typedSearch, SEARCH_DELAY_MS);
  // Yazı değişti ama istek henüz gitmedi: eski aramanın sonucu ekranda kalmamalı.
  const isWaitingForTyping = typedSearch !== search;
  const { cities, allCities, move } = useMyCities();
  // Seçili şehir listeden çıkarıldıysa tüm şehirlere dönülür.
  const city = selectedCity && cities.includes(selectedCity) ? selectedCity : null;
  // Şehir üstten seçildiyse o geçerlidir; yazılan şehir adı yalnızca seçim yokken ayrılır.
  const parsed = city ? { search, city } : separateCity(search, allCities);
  const query = useJobs({ ...parsed, workType });
  const isHeaderCollapsed = header.isCollapsed || isSearchFocused;

  function selectCity(nextCity: string | null) {
    setSelectedCity(nextCity);
    header.changeCollapsed(false);
  }

  function clearFilters() {
    selectCity(null);
    setWorkType(null);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <JobsHeader
          cities={cities}
          city={city}
          onSelectCity={selectCity}
          countLabel={isWaitingForTyping ? undefined : query.countLabel}
          isCollapsed={isHeaderCollapsed}
        />
        <View style={[styles.search, !isHeaderCollapsed && styles.overlappingSearch]}>
          <SearchInput
            value={searchText}
            placeholder={city ? `${city} ilanlarında ara` : 'İş, şirket veya şehir ara'}
            onChange={setSearchText}
            onFocusChange={setIsSearchFocused}
          />
          <WorkTypeFilter selected={workType} onSelect={setWorkType} />
        </View>
      </View>
      <CityTabs cities={cities} selectedCity={city} onSelect={selectCity} onMove={move} />
      {isWaitingForTyping ? (
        <JobListSkeleton />
      ) : (
        <JobList
          key={`${search}|${city}|${workType}`}
          query={query}
          filters={{ search, city, workType }}
          onClearFilters={clearFilters}
          onScroll={header.handleScroll}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { paddingBottom: spacing.lg, backgroundColor: colors.night },
  search: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg },
  /** Arama kutusu şehir sahnesinin alt kenarına biner. */
  overlappingSearch: { marginTop: -spacing.xl },
});

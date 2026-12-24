import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CityFilter } from '@/components/CityFilter';
import { HEADER_COLLAPSE_DISTANCE, JobsHeader } from '@/components/JobsHeader';
import { JobList } from '@/components/JobList';
import { JobListSkeleton } from '@/components/JobListSkeleton';
import { SearchInput } from '@/components/SearchInput';
import { useCollapsibleHeader } from '@/hooks/useCollapsibleHeader';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useJobs } from '@/hooks/useJobs';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/layout';

const SEARCH_DELAY_MS = 400;

export default function JobsScreen() {
  const [searchText, setSearchText] = useState('');
  const [city, setCity] = useState<string | null>(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const header = useCollapsibleHeader(HEADER_COLLAPSE_DISTANCE);

  const typedSearch = searchText.trim();
  const search = useDebouncedValue(typedSearch, SEARCH_DELAY_MS);
  // Yazı değişti ama istek henüz gitmedi: eski aramanın sonucu ekranda kalmamalı.
  const isWaitingForTyping = typedSearch !== search;
  const query = useJobs({ search, city });
  const isHeaderCollapsed = header.isCollapsed || isSearchFocused;

  function selectCity(nextCity: string | null) {
    setCity(nextCity);
    header.changeCollapsed(false);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <JobsHeader
          city={city}
          totalCount={isWaitingForTyping ? undefined : query.totalCount}
          isCollapsed={isHeaderCollapsed}
        />
        <View style={[styles.search, !isHeaderCollapsed && styles.overlappingSearch]}>
          <SearchInput
            value={searchText}
            placeholder={city ? `${city} ilanlarında ara` : 'İş, şirket veya şehir ara'}
            onChange={setSearchText}
            onFocusChange={setIsSearchFocused}
          />
        </View>
      </View>
      <CityFilter selectedCity={city} onSelect={selectCity} />
      {isWaitingForTyping ? (
        <JobListSkeleton />
      ) : (
        <JobList key={`${search}|${city}`} query={query} onScroll={header.handleScroll} />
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

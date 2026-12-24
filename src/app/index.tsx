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
      <JobsHeader
        city={city}
        totalCount={isWaitingForTyping ? undefined : query.totalCount}
        isCollapsed={isHeaderCollapsed}
      />
      <View style={!isHeaderCollapsed && styles.overlappingFilters}>
        <SearchInput
          value={searchText}
          onChange={setSearchText}
          onFocusChange={setIsSearchFocused}
        />
        <CityFilter selectedCity={city} onSelect={selectCity} />
      </View>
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
  /** Arama kutusu şehir sahnesinin alt kenarına biner. */
  overlappingFilters: { marginTop: -spacing.xl },
});

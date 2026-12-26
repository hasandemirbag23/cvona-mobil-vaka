import { useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  type ListRenderItem,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { ConnectionError } from '@/api/errors';
import type { JobFilters, JobSummary } from '@/api/types';
import type { useJobs } from '@/hooks/useJobs';
import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';

import { ErrorView } from './ErrorView';
import { JobCard } from './JobCard';
import { JobListFooter } from './JobListFooter';
import { JobListSkeleton } from './JobListSkeleton';
import { NoJobsView } from './NoJobsView';

const renderJob: ListRenderItem<JobSummary> = ({ item }) => <JobCard job={item} />;
const getJobKey = (job: JobSummary) => String(job.id);

/** Sona bu kadar ekran kala sıradaki sayfa istenir; API'nin gecikmesi daha az hissedilir. */
const LOAD_AHEAD_SCREENS = 3;

type Props = {
  query: ReturnType<typeof useJobs>;
  filters: JobFilters;
  onClearFilters: () => void;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
};

export function JobList({ query, filters, onClearFilters, onScroll }: Props) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function handleRefresh() {
    setIsRefreshing(true);
    await query.refresh();
    setIsRefreshing(false);
  }

  function loadNextPage() {
    // Hatadan sonra kullanıcı "Tekrar dene" demeden aynı sayfa yeniden istenmez.
    if (query.hasNextPage && !query.isFetching && !query.isFetchNextPageError) {
      query.fetchNextPage();
    }
  }

  if (query.isPending) return <JobListSkeleton />;
  if (!query.data) return <ErrorView error={query.error} onRetry={() => query.refetch()} />;

  return (
    <FlatList
      data={query.jobs}
      renderItem={renderJob}
      keyExtractor={getJobKey}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onScroll={onScroll}
      scrollEventThrottle={32}
      onEndReached={loadNextPage}
      onEndReachedThreshold={LOAD_AHEAD_SCREENS}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          colors={[colors.text]}
          progressBackgroundColor={colors.background}
          tintColor={colors.textMuted}
        />
      }
      ListHeaderComponent={
        query.isRefetchError ? (
          <Text style={styles.refreshError}>
            {query.error instanceof ConnectionError
              ? 'Bağlantı yok, liste yenilenemedi.'
              : 'Liste yenilenemedi.'}{' '}
            Tekrar denemek için aşağı çek.
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        <NoJobsView filters={filters} onClearFilters={onClearFilters} />
      }
      ListFooterComponent={
        <JobListFooter
          isLoading={query.isFetchingNextPage}
          error={query.isFetchNextPageError ? query.error : null}
          onRetry={() => query.fetchNextPage()}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, paddingBottom: spacing.xl },
  refreshError: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    fontFamily: fonts.regular,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
});

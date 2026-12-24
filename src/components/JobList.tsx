import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, type ListRenderItem } from 'react-native';

import type { JobFilters, JobSummary } from '@/api/types';
import { useJobs } from '@/hooks/useJobs';
import { fontSize, spacing } from '@/theme/layout';
import { useColors } from '@/theme/useColors';

import { ErrorView } from './ErrorView';
import { JobCard } from './JobCard';
import { JobListFooter } from './JobListFooter';
import { JobListSkeleton } from './JobListSkeleton';
import { StatusView } from './StatusView';

const renderJob: ListRenderItem<JobSummary> = ({ item }) => <JobCard job={item} />;
const getJobKey = (job: JobSummary) => String(job.id);

type Props = { filters: JobFilters };

export function JobList({ filters }: Props) {
  const colors = useColors();
  const query = useJobs(filters);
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
      onEndReached={loadNextPage}
      onEndReachedThreshold={1}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
      ListHeaderComponent={
        <Text style={[styles.info, { color: colors.textMuted }]}>
          {query.isRefetchError && 'Liste yenilenemedi. '}
          {query.totalCount} ilan bulundu
        </Text>
      }
      ListEmptyComponent={
        <StatusView
          icon="search-off"
          title="İlan bulunamadı"
          message="Başka bir kelime veya şehir deneyebilirsin."
        />
      }
      ListFooterComponent={
        <JobListFooter
          isLoading={query.isFetchingNextPage}
          hasError={query.isFetchNextPageError}
          onRetry={() => query.fetchNextPage()}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: spacing.lg, gap: spacing.md },
  info: { fontSize: fontSize.small },
});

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

import type { JobSummary } from '@/api/types';
import type { useJobs } from '@/hooks/useJobs';
import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';

import { ErrorView } from './ErrorView';
import { JobCard } from './JobCard';
import { JobListFooter } from './JobListFooter';
import { JobListSkeleton } from './JobListSkeleton';
import { StatusView } from './StatusView';

const renderJob: ListRenderItem<JobSummary> = ({ item }) => <JobCard job={item} />;
const getJobKey = (job: JobSummary) => String(job.id);

type Props = {
  query: ReturnType<typeof useJobs>;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
};

export function JobList({ query, onScroll }: Props) {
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
      onEndReachedThreshold={1}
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
          <Text style={styles.refreshError}>Liste yenilenemedi. Tekrar denemek için aşağı çek.</Text>
        ) : undefined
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
  list: { flexGrow: 1, paddingBottom: spacing.xl },
  refreshError: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    fontFamily: fonts.regular,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
});

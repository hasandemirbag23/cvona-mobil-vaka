import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { isJobClosedError } from '@/api/errors';
import { ErrorView } from '@/components/ErrorView';
import { FavoriteButton } from '@/components/FavoriteButton';
import { JobDetail } from '@/components/JobDetail';
import { StatusView } from '@/components/StatusView';
import { useJob } from '@/hooks/useJob';
import { colors } from '@/theme/colors';

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: job, error, refetch } = useJob(Number(id));

  // İlan daha önce açılmış olsa bile kapandıysa eski bilgiler gösterilmez.
  if (isJobClosedError(error)) {
    return (
      <StatusView
        icon="event-busy"
        title="Bu ilan yayından kaldırıldı"
        message="Artık başvuru alınmıyor. Diğer ilanlara göz atabilirsin."
        action={{ label: 'İlanlara dön', onPress: () => router.dismissTo('/') }}
      />
    );
  }
  if (job) {
    return (
      <>
        <Stack.Screen options={{ headerRight: () => <FavoriteButton job={job} outlineColor={colors.onNight} /> }} />
        <JobDetail job={job} />
      </>
    );
  }
  if (error) return <ErrorView error={error} onRetry={() => refetch()} />;
  return (
    <ActivityIndicator
      accessibilityLabel="İlan yükleniyor"
      size="large"
      color={colors.text}
      style={styles.loading}
    />
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1 },
});

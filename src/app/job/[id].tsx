import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ConnectionError, isJobClosedError } from '@/api/errors';
import { hasDetails } from '@/api/types';
import { ErrorView } from '@/components/ErrorView';
import { FavoriteButton } from '@/components/FavoriteButton';
import { JobDetail } from '@/components/JobDetail';
import { OfflineNote } from '@/components/OfflineNote';
import { StatusView } from '@/components/StatusView';
import { useJob } from '@/hooks/useJob';
import { useFavorites } from '@/store/favorites';
import { colors } from '@/theme/colors';

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, error, refetch } = useJob(Number(id));
  const favorite = useFavorites((state) => state.favorites[Number(id)]);
  const isOffline = error instanceof ConnectionError;
  const savedJob = isOffline && favorite && hasDetails(favorite.job) ? favorite.job : undefined;
  const job = data ?? savedJob;

  // İlan daha önce açılmış olsa bile kapandıysa eski bilgiler gösterilmez. Bağlantı yoksa
  // favoriye yazılmış son bilgiye bakılır.
  if (isJobClosedError(error) || (isOffline && favorite?.isClosed)) {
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
        {isOffline && <OfflineNote />}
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

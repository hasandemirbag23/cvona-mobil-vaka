import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ConnectionError, isJobClosedError } from '@/api/errors';
import { hasDetails } from '@/api/types';
import { ErrorView } from '@/components/ErrorView';
import { FavoriteButton } from '@/components/FavoriteButton';
import { JobDetail } from '@/components/JobDetail';
import { SavedInfoNote } from '@/components/SavedInfoNote';
import { StatusView } from '@/components/StatusView';
import { useJob } from '@/hooks/useJob';
import { useFavorites } from '@/store/favorites';
import { colors } from '@/theme/colors';

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, error, refetch } = useJob(Number(id));
  const favorite = useFavorites((state) => state.favorites[Number(id)]);
  // Kayıt ekran açılırken okunur; ilan burada favorilerden çıkarılınca ekran boşalmaz.
  const [savedJob] = useState(favorite?.job);
  // Cevap gelene kadar veya istek başarısız olunca telefondaki kayıt gösterilir.
  const job = data ?? (savedJob && hasDetails(savedJob) ? savedJob : undefined);

  // İlan daha önce açılmış olsa bile kapandıysa eski bilgiler gösterilmez.
  if (isJobClosedError(error) || favorite?.isClosed) {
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
        {error && <SavedInfoNote isOffline={error instanceof ConnectionError} />}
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

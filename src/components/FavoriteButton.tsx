import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useQueryClient } from '@tanstack/react-query';
import { Pressable, StyleSheet } from 'react-native';

import { hasDetails, type Job, type JobSummary } from '@/api/types';
import { jobQueryOptions } from '@/hooks/useJob';
import { useFavorites, useIsFavorite } from '@/store/favorites';
import { colors } from '@/theme/colors';
import { MIN_TOUCH_SIZE } from '@/theme/layout';

/** `outlineColor`, düğme koyu bir zeminde duruyorsa boş kalbin rengini değiştirir. */
type Props = { job: JobSummary | Job; outlineColor?: string };

export function FavoriteButton({ job, outlineColor = colors.textMuted }: Props) {
  const queryClient = useQueryClient();
  const isFavorite = useIsFavorite(job.id);
  const toggle = useFavorites((state) => state.toggle);

  function handlePress() {
    toggle(job);
    // Detay şimdiden indirilir ve favoriye yazılır; ilan sonra bağlantı yokken de açılır.
    if (!isFavorite && !hasDetails(job)) queryClient.prefetchQuery(jobQueryOptions(job.id));
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      onPress={handlePress}
      style={styles.button}
    >
      <MaterialIcons
        name={isFavorite ? 'favorite' : 'favorite-border'}
        size={24}
        color={isFavorite ? colors.favorite : outlineColor}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

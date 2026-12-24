import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet } from 'react-native';

import type { JobSummary } from '@/api/types';
import { useFavorites, useIsFavorite } from '@/store/favorites';
import { colors } from '@/theme/colors';
import { MIN_TOUCH_SIZE } from '@/theme/layout';

/** `outlineColor`, düğme koyu bir zeminde duruyorsa boş kalbin rengini değiştirir. */
type Props = { job: JobSummary; outlineColor?: string };

export function FavoriteButton({ job, outlineColor = colors.textMuted }: Props) {
  const isFavorite = useIsFavorite(job.id);
  const toggle = useFavorites((state) => state.toggle);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      onPress={() => toggle(job)}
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

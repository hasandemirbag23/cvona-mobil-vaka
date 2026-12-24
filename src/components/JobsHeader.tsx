import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';

import { CityPager } from './CityPager';
import { landmarks } from './landmarks';

const EXPANDED_HEIGHT = 196;
const COLLAPSED_HEIGHT = 52;

/** Başlık küçülünce listeye kalan ek alan. */
export const HEADER_COLLAPSE_DISTANCE = EXPANDED_HEIGHT - COLLAPSED_HEIGHT;

type Props = {
  cities: string[];
  city: string | null;
  onSelectCity: (city: string | null) => void;
  countLabel?: string;
  isCollapsed: boolean;
};

export function JobsHeader({ cities, city, onSelectCity, countLabel, isCollapsed }: Props) {
  const { top } = useSafeAreaInsets();
  const landmark = city ? landmarks[city] : undefined;
  const height = top + (isCollapsed ? COLLAPSED_HEIGHT : EXPANDED_HEIGHT);

  return (
    <View style={{ height, paddingTop: top }}>
      {!isCollapsed && (
        <View style={styles.scene}>
          {/* Şehir listesi değişince baştan kurulur; eski kaydırma konumu yanlış şehri seçmesin. */}
          <CityPager
            key={cities.join()}
            options={[null, ...cities]}
            selectedCity={city}
            onSelect={onSelectCity}
          />
        </View>
      )}
      {/* Dokunmalar yazılardan geçer; sahne yazıların üstünden de kaydırılabilir. */}
      <View pointerEvents="none" style={[styles.titles, isCollapsed && styles.collapsedTitles]}>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={1.3}
          style={[styles.title, isCollapsed && styles.collapsedTitle]}
        >
          {city ?? 'Tüm şehirler'}
        </Text>
        {countLabel && (
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.title, styles.count, isCollapsed && styles.collapsedTitle]}
          >
            {countLabel}
          </Text>
        )}
        {!isCollapsed && landmark && (
          <Text maxFontSizeMultiplier={1.3} style={styles.landmark}>
            {landmark.name}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  titles: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  collapsedTitles: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { fontFamily: fonts.bold, fontSize: fontSize.heading, color: colors.onNight },
  collapsedTitle: { fontSize: fontSize.title },
  count: { color: colors.light },
  landmark: { fontFamily: fonts.medium, fontSize: fontSize.body, color: colors.onNight },
});

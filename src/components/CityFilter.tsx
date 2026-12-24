import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useCities } from '@/hooks/useCities';
import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, spacing } from '@/theme/layout';

type Props = { selectedCity: string | null; onSelect: (city: string | null) => void };

export function CityFilter({ selectedCity, onSelect }: Props) {
  const { data: cities = [], isError, refetch } = useCities();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      <CityTab label="Tüm şehirler" isSelected={!selectedCity} onPress={() => onSelect(null)} />
      {cities.map((city) => (
        <CityTab
          key={city}
          label={city}
          isSelected={city === selectedCity}
          onPress={() => onSelect(city)}
        />
      ))}
      {isError && (
        <CityTab label="Şehirler yüklenemedi, tekrar dene" isSelected={false} onPress={() => refetch()} />
      )}
    </ScrollView>
  );
}

type CityTabProps = { label: string; isSelected: boolean; onPress: () => void };

function CityTab({ label, isSelected, onPress }: CityTabProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}
      style={[styles.tab, isSelected && styles.selectedTab]}
    >
      <Text style={[styles.label, isSelected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 0, borderBottomWidth: 1, borderBottomColor: colors.line },
  content: { paddingHorizontal: spacing.lg, gap: spacing.xl },
  tab: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  selectedTab: { borderBottomColor: colors.text },
  label: { fontFamily: fonts.medium, fontSize: fontSize.body, color: colors.textMuted },
  selectedLabel: { color: colors.text },
});

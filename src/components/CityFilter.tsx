import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useCities } from '@/hooks/useCities';
import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, radius, spacing } from '@/theme/layout';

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
      <Chip label="Tüm şehirler" isSelected={!selectedCity} onPress={() => onSelect(null)} />
      {cities.map((city) => (
        <Chip
          key={city}
          label={city}
          isSelected={city === selectedCity}
          onPress={() => onSelect(city)}
        />
      ))}
      {isError && (
        <Chip label="Şehirler yüklenemedi, tekrar dene" isSelected={false} onPress={() => refetch()} />
      )}
    </ScrollView>
  );
}

type ChipProps = { label: string; isSelected: boolean; onPress: () => void };

function Chip({ label, isSelected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}
      style={styles.touchArea}
    >
      <View style={[styles.chip, isSelected && styles.selectedChip]}>
        <Text style={[styles.label, isSelected && styles.selectedLabel]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  content: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.sm },
  touchArea: { minHeight: MIN_TOUCH_SIZE, justifyContent: 'center' },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  selectedChip: { backgroundColor: colors.accent },
  label: { fontFamily: fonts.medium, fontSize: fontSize.body, color: colors.text },
  selectedLabel: { fontFamily: fonts.bold, color: colors.onAccent },
});

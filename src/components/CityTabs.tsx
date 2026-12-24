import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, spacing } from '@/theme/layout';

type Props = {
  cities: string[];
  selectedCity: string | null;
  onSelect: (city: string | null) => void;
};

const ALL_CITIES = 'Tüm şehirler';

export function CityTabs({ cities, selectedCity, onSelect }: Props) {
  const router = useRouter();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const tabPositions = useRef<Record<string, number>>({});

  // Şehir sahne kaydırılarak seçilince adı ekranın dışında kalabilir.
  useEffect(() => {
    const x = tabPositions.current[selectedCity ?? ALL_CITIES] ?? 0;
    scrollRef.current?.scrollTo({ x: Math.max(x - MIN_TOUCH_SIZE, 0), animated: true });
  }, [selectedCity]);

  return (
    <View style={styles.row}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.tabs}
      >
        {[null, ...cities].map((city) => {
          const label = city ?? ALL_CITIES;
          const isSelected = city === selectedCity;
          return (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(city)}
              onLayout={({ nativeEvent }) => {
                tabPositions.current[label] = nativeEvent.layout.x;
              }}
              style={[styles.tab, isSelected && styles.selectedTab]}
            >
              <Text style={[styles.label, isSelected && styles.selectedLabel]}>{label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Şehirlerimi düzenle"
        onPress={() => router.push('/cities')}
        style={styles.edit}
      >
        <MaterialIcons name="playlist-add" size={26} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.line },
  tabs: { paddingHorizontal: spacing.lg, gap: spacing.xl },
  tab: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  selectedTab: { borderBottomColor: colors.text },
  label: { fontFamily: fonts.medium, fontSize: fontSize.body, color: colors.textMuted },
  selectedLabel: { color: colors.text },
  edit: {
    width: MIN_TOUCH_SIZE + spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
});

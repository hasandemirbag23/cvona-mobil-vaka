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

import { useTabDrag } from '@/hooks/useTabDrag';
import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, radius, spacing } from '@/theme/layout';

type Props = {
  cities: string[];
  selectedCity: string | null;
  onSelect: (city: string | null) => void;
  onMove: (city: string, index: number) => void;
};

const ALL_CITIES = 'Tüm şehirler';
const TAB_GAP = spacing.xl;
const LONG_PRESS_MS = 300;

export function CityTabs({ cities, selectedCity, onSelect, onMove }: Props) {
  const router = useRouter();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { draggedIndex, layouts, scrollProps, startDrag, getOffset } = useTabDrag({
    cities,
    gap: TAB_GAP,
    scrollRef,
    onMove,
  });

  // Şehir sahne kaydırılarak seçilince adı ekranın dışında kalabilir.
  useEffect(() => {
    const x = layouts.current[selectedCity ?? ALL_CITIES]?.x ?? 0;
    scrollRef.current?.scrollTo({ x: Math.max(x - MIN_TOUCH_SIZE, 0), animated: true });
  }, [selectedCity, layouts]);

  return (
    <View style={styles.row}>
      <ScrollView
        ref={scrollRef}
        horizontal
        {...scrollProps}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.tabs}
      >
        {[null, ...cities].map((city, position) => {
          const label = city ?? ALL_CITIES;
          const isSelected = city === selectedCity;
          // "Tüm şehirler" hep başta durur, sıralamaya girmez.
          const index = position - 1;
          const isDragged = index === draggedIndex;
          const isFaded = draggedIndex !== undefined && !isDragged;
          return (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(city)}
              delayLongPress={LONG_PRESS_MS}
              onLongPress={
                city ? ({ nativeEvent }) => startDrag(index, nativeEvent.pageX) : undefined
              }
              onLayout={({ nativeEvent }) => {
                layouts.current[label] = nativeEvent.layout;
              }}
              style={[
                styles.tab,
                isSelected && styles.selectedTab,
                isDragged && styles.draggedTab,
                isFaded && styles.fadedTab,
                { transform: [{ translateX: getOffset(index) }, { scale: isDragged ? 1.12 : 1 }] },
              ]}
            >
              {isDragged && <View style={styles.draggedBackground} />}
              <Text
                style={[
                  styles.label,
                  isSelected && styles.selectedLabel,
                  isDragged && styles.draggedLabel,
                ]}
              >
                {label}
              </Text>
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
  tabs: { paddingHorizontal: spacing.lg, gap: TAB_GAP },
  tab: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  selectedTab: { borderBottomColor: colors.text },
  draggedTab: { zIndex: 1, borderBottomColor: 'transparent' },
  fadedTab: { opacity: 0.4 },
  /** Yazının dışına taşar; sekmenin genişliği değişmediği için diğer şehirler oynamaz. */
  draggedBackground: {
    position: 'absolute',
    top: spacing.sm,
    bottom: spacing.xs,
    left: -spacing.md,
    right: -spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.night,
  },
  label: { fontFamily: fonts.medium, fontSize: fontSize.body, color: colors.textMuted },
  selectedLabel: { color: colors.text },
  draggedLabel: { color: colors.onNight },
  edit: {
    width: MIN_TOUCH_SIZE + spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
});

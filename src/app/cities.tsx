import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { CityOrderList } from '@/components/CityOrderList';
import { useMyCities } from '@/hooks/useMyCities';
import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, spacing } from '@/theme/layout';

export default function CitiesScreen() {
  const { bottom } = useSafeAreaInsets();
  const { cities, otherCities, isError, refetch, add, remove, move } = useMyCities();
  const [isDragging, setIsDragging] = useState(false);

  return (
    <ScrollView
      scrollEnabled={!isDragging}
      contentContainerStyle={{ paddingBottom: bottom + spacing.xl }}
    >
      <Text style={styles.hint}>
        Ana ekranda yana kaydırınca bu şehirler, bu sırayla gelir. Sırayı değiştirmek için soldaki
        çizgilerden tutup sürükle.
      </Text>
      <CityOrderList cities={cities} onMove={move} onRemove={remove} onDragChange={setIsDragging} />
      {cities.length === 0 && !isError && (
        <Text style={styles.hint}>Şehir seçmedin, ana ekranda yalnızca tüm şehirler görünür.</Text>
      )}

      {otherCities.length > 0 && (
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Şehir ekle
        </Text>
      )}
      {otherCities.map((city) => (
        <View key={city} style={styles.row}>
          <Text style={styles.name}>{city}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${city}, ekle`}
            onPress={() => add(city)}
            style={({ pressed }) => [styles.add, pressed && styles.pressed]}
          >
            <MaterialIcons name="add" size={22} color={colors.text} />
          </Pressable>
        </View>
      ))}
      {isError && (
        <View style={styles.error}>
          <Text style={styles.hint}>Şehirler yüklenemedi.</Text>
          <Button label="Tekrar dene" onPress={() => refetch()} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hint: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    fontFamily: fonts.regular,
    fontSize: fontSize.body,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: MIN_TOUCH_SIZE + spacing.sm,
    marginHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  name: { flex: 1, fontFamily: fonts.medium, fontSize: fontSize.title, color: colors.textMuted },
  sectionTitle: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.sm,
    fontFamily: fonts.bold,
    fontSize: fontSize.title,
    color: colors.text,
  },
  add: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.5 },
  error: { alignItems: 'center' },
});

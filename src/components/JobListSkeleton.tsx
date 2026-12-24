import { StyleSheet, View } from 'react-native';

import { radius, spacing } from '@/theme/layout';
import { useColors } from '@/theme/useColors';

const CARD_COUNT = 6;

export function JobListSkeleton() {
  const colors = useColors();
  const bar = { backgroundColor: colors.skeleton };

  return (
    <View accessible accessibilityLabel="İlanlar yükleniyor" style={styles.list}>
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <View
          key={index}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <View style={[styles.bar, styles.titleBar, bar]} />
          <View style={[styles.bar, styles.companyBar, bar]} />
          <View style={[styles.bar, styles.cityBar, bar]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
  card: { padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderRadius: radius.md },
  bar: { height: 14, borderRadius: radius.sm },
  titleBar: { width: '70%' },
  companyBar: { width: '40%' },
  cityBar: { width: '50%' },
});

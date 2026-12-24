import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/layout';

const CARD_COUNT = 5;

export function JobListSkeleton() {
  return (
    <View accessible accessibilityLabel="İlanlar yükleniyor" style={styles.list}>
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.logo} />
          <View style={styles.lines}>
            <View style={[styles.line, styles.titleLine]} />
            <View style={[styles.line, styles.companyLine]} />
            <View style={[styles.line, styles.metaLine]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, overflow: 'hidden', padding: spacing.lg, paddingTop: 0, gap: spacing.md },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  logo: { width: 46, height: 46, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  lines: { flex: 1, gap: spacing.md },
  line: { height: 14, borderRadius: 7, backgroundColor: colors.surfaceRaised },
  titleLine: { width: '80%' },
  companyLine: { width: '45%' },
  metaLine: { width: '60%' },
});

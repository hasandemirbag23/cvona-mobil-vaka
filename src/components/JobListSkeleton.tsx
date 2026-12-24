import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme/colors';
import { spacing } from '@/theme/layout';

const ROW_COUNT = 6;

export function JobListSkeleton() {
  return (
    <View accessible accessibilityLabel="İlanlar yükleniyor" style={styles.list}>
      {Array.from({ length: ROW_COUNT }, (_, index) => (
        <View key={index} style={styles.row}>
          <View style={[styles.line, styles.titleLine]} />
          <View style={[styles.line, styles.companyLine]} />
          <View style={[styles.line, styles.detailLine]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, overflow: 'hidden', paddingHorizontal: spacing.lg },
  row: {
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  line: { height: 14, borderRadius: 3, backgroundColor: colors.surface },
  titleLine: { width: '70%' },
  companyLine: { width: '35%' },
  detailLine: { width: '50%' },
});

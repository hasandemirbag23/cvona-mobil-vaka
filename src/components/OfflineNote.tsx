import { StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';

export function OfflineNote() {
  return (
    <Text accessibilityLiveRegion="polite" style={styles.note}>
      Bağlantı yok, kayıtlı bilgiler gösteriliyor
    </Text>
  );
}

const styles = StyleSheet.create({
  note: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fonts.medium,
    fontSize: fontSize.body,
    color: colors.text,
    backgroundColor: colors.surface,
  },
});

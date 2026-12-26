import { StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';

type Props = { isOffline: boolean };

/** Ekrandaki bilgilerin sunucudan değil, telefondaki kayıttan geldiğini söyler. */
export function SavedInfoNote({ isOffline }: Props) {
  return (
    <Text accessibilityLiveRegion="polite" style={styles.note}>
      {isOffline ? 'Bağlantı yok' : 'İlan güncellenemedi'}, kayıtlı bilgiler gösteriliyor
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

import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';

import { Button } from './Button';

type Props = { isLoading: boolean; hasError: boolean; onRetry: () => void };

export function JobListFooter({ isLoading, hasError, onRetry }: Props) {
  if (isLoading) return <ActivityIndicator color={colors.accent} style={styles.footer} />;
  if (!hasError) return null;
  return (
    <View style={styles.footer}>
      <Text style={styles.message}>Devamı yüklenemedi.</Text>
      <Button label="Tekrar dene" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { padding: spacing.lg, gap: spacing.sm, alignItems: 'center' },
  message: { fontFamily: fonts.regular, fontSize: fontSize.body, color: colors.textMuted },
});

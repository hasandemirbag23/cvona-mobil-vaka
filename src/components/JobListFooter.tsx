import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing } from '@/theme/layout';
import { useColors } from '@/theme/useColors';

import { Button } from './Button';

type Props = { isLoading: boolean; hasError: boolean; onRetry: () => void };

export function JobListFooter({ isLoading, hasError, onRetry }: Props) {
  const colors = useColors();

  if (isLoading) return <ActivityIndicator color={colors.primary} style={styles.footer} />;
  if (!hasError) return null;
  return (
    <View style={styles.footer}>
      <Text style={[styles.message, { color: colors.textMuted }]}>Devamı yüklenemedi.</Text>
      <Button label="Tekrar dene" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { padding: spacing.lg, gap: spacing.sm, alignItems: 'center' },
  message: { fontSize: fontSize.body },
});

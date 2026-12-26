import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { ConnectionError } from '@/api/errors';
import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';

import { Button } from './Button';

type Props = { isLoading: boolean; error: Error | null; onRetry: () => void };

export function JobListFooter({ isLoading, error, onRetry }: Props) {
  if (isLoading) return <ActivityIndicator color={colors.text} style={styles.footer} />;
  if (!error) return null;
  return (
    <View style={styles.footer}>
      <Text style={styles.message}>
        {error instanceof ConnectionError
          ? 'Bağlantı yok, devamı yüklenemedi.'
          : 'Devamı yüklenemedi.'}
      </Text>
      <Button label="Tekrar dene" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { padding: spacing.lg, gap: spacing.sm, alignItems: 'center' },
  message: { fontFamily: fonts.regular, fontSize: fontSize.body, color: colors.textMuted },
});

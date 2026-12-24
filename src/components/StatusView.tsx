import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing } from '@/theme/layout';
import { useColors } from '@/theme/useColors';

import { Button } from './Button';

type Props = {
  icon: ComponentProps<typeof MaterialIcons>['name'];
  title: string;
  message: string;
  action?: { label: string; onPress: () => void };
};

/** Hata ve boş sonuç gibi, gösterilecek içeriğin olmadığı durumların ortak görünümü. */
export function StatusView({ icon, title, message, action }: Props) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      <MaterialIcons name={icon} size={44} color={colors.textMuted} />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>
      {action && <Button {...action} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.sm,
  },
  title: { fontSize: fontSize.title, fontWeight: '600', textAlign: 'center' },
  message: { fontSize: fontSize.body, textAlign: 'center', marginBottom: spacing.sm },
});

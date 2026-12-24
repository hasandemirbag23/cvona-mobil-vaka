import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';

import { Button } from './Button';

type Props = {
  icon: ComponentProps<typeof MaterialIcons>['name'];
  title: string;
  message: string;
  action?: { label: string; onPress: () => void };
};

/** Hata ve boş sonuç gibi, gösterilecek içeriğin olmadığı durumların ortak görünümü. */
export function StatusView({ icon, title, message, action }: Props) {
  return (
    <View style={styles.container}>
      <MaterialIcons name={icon} size={44} color={colors.textMuted} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {action && <Button {...action} />}
    </View>
  );
}

const styles = StyleSheet.create({
  /** Üstten başlar; ortalansaydı arama yaparken mesaj klavyenin arkasında kalırdı. */
  container: {
    flexGrow: 1,
    alignItems: 'center',
    padding: spacing.xxl,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize.title,
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    marginBottom: spacing.sm,
    fontFamily: fonts.regular,
    fontSize: fontSize.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});

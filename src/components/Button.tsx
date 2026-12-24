import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, radius, spacing } from '@/theme/layout';

type Props = { label: string; onPress: () => void };

export function Button({ label, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  pressed: { opacity: 0.8 },
  label: { fontFamily: fonts.bold, fontSize: fontSize.body, color: colors.onAccent },
});

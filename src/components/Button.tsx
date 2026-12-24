import { Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, MIN_TOUCH_SIZE, radius, spacing } from '@/theme/layout';
import { useColors } from '@/theme/useColors';

type Props = { label: string; onPress: () => void };

export function Button({ label, onPress }: Props) {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={[styles.label, { color: colors.onPrimary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radius.sm,
  },
  label: { fontSize: fontSize.body, fontWeight: '600' },
});

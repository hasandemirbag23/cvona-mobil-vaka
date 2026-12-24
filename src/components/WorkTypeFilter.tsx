import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { WORK_TYPES, type WorkType } from '@/api/types';
import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, radius, spacing } from '@/theme/layout';

type Props = { selected: WorkType | null; onSelect: (workType: WorkType | null) => void };

/** Küçük bir düğme; dokununca çalışma şekilleri alttan açılır. Seçim düğmenin üstünde yazar. */
export function WorkTypeFilter({ selected, onSelect }: Props) {
  const { bottom } = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);

  function select(workType: WorkType | null) {
    setIsOpen(false);
    onSelect(workType);
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Çalışma şekli filtresi, seçili: ${selected ?? 'Hepsi'}`}
        onPress={() => setIsOpen(true)}
        style={[styles.button, selected && styles.activeButton]}
      >
        <MaterialIcons name="tune" size={22} color={colors.text} />
        {selected && (
          <Text maxFontSizeMultiplier={1.2} style={styles.buttonLabel}>
            {selected}
          </Text>
        )}
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable
          accessibilityLabel="Filtreyi kapat"
          onPress={() => setIsOpen(false)}
          style={styles.backdrop}
        />
        <View style={[styles.sheet, { paddingBottom: bottom + spacing.lg }]}>
          <Text accessibilityRole="header" style={styles.title}>
            Çalışma şekli
          </Text>
          {[null, ...WORK_TYPES].map((workType) => {
            const isSelected = workType === selected;
            return (
              <Pressable
                key={workType ?? 'all'}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => select(workType)}
                style={({ pressed }) => [styles.option, pressed && styles.pressedOption]}
              >
                <Text style={[styles.optionLabel, isSelected && styles.selectedLabel]}>
                  {workType ?? 'Hepsi'}
                </Text>
                {isSelected && <MaterialIcons name="check" size={22} color={colors.text} />}
              </Pressable>
            );
          })}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minWidth: MIN_TOUCH_SIZE,
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  activeButton: { backgroundColor: colors.light },
  buttonLabel: { fontFamily: fonts.medium, fontSize: fontSize.small, color: colors.text },
  backdrop: { flex: 1, backgroundColor: colors.backdrop },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: spacing.lg,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
    backgroundColor: colors.background,
  },
  title: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    fontFamily: fonts.bold,
    fontSize: fontSize.title,
    color: colors.text,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: spacing.lg,
  },
  pressedOption: { backgroundColor: colors.surface },
  optionLabel: { fontFamily: fonts.regular, fontSize: fontSize.body, color: colors.text },
  selectedLabel: { fontFamily: fonts.bold },
});

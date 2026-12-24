import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, radius, spacing } from '@/theme/layout';

type Props = {
  value: string;
  onChange: (value: string) => void;
  onFocusChange: (isFocused: boolean) => void;
};

export function SearchInput({ value, onChange, onFocusChange }: Props) {
  return (
    <View style={styles.container}>
      <MaterialIcons name="search" size={22} color={colors.onInputMuted} />
      <TextInput
        accessibilityLabel="İlan ara"
        placeholder="İş, şirket veya şehir ara"
        placeholderTextColor={colors.onInputMuted}
        value={value}
        onChangeText={onChange}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        autoCorrect={false}
        returnKeyType="search"
        style={styles.input}
      />
      {value !== '' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Aramayı temizle"
          onPress={() => onChange('')}
          style={styles.clear}
        >
          <MaterialIcons name="close" size={20} color={colors.onInputMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_SIZE,
    marginHorizontal: spacing.lg,
    paddingLeft: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.input,
  },
  input: {
    flex: 1,
    minHeight: MIN_TOUCH_SIZE,
    marginLeft: spacing.sm,
    fontFamily: fonts.regular,
    fontSize: fontSize.body,
    color: colors.onInput,
  },
  clear: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, radius, spacing } from '@/theme/layout';

type Props = {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onFocusChange: (isFocused: boolean) => void;
};

export function SearchInput({ value, placeholder, onChange, onFocusChange }: Props) {
  return (
    <View style={styles.container}>
      <MaterialIcons name="search" size={22} color={colors.textMuted} />
      <TextInput
        accessibilityLabel="İlan ara"
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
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
          <MaterialIcons name="close" size={20} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_SIZE,
    paddingLeft: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    minHeight: MIN_TOUCH_SIZE,
    marginLeft: spacing.sm,
    fontFamily: fonts.regular,
    fontSize: fontSize.body,
    color: colors.text,
  },
  clear: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

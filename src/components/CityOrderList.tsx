import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, radius, spacing } from '@/theme/layout';

const ROW_HEIGHT = 56;

type Props = {
  cities: string[];
  onMove: (city: string, index: number) => void;
  onRemove: (city: string) => void;
  /** Sürükleme sürerken sayfanın kaymaması için. */
  onDragChange: (isDragging: boolean) => void;
};

type Drag = { index: number; startY: number; offset: number };

const getTarget = ({ index, offset }: Drag) => index + Math.round(offset / ROW_HEIGHT);

/** Sürüklenen satır parmağı izler, üzerinden geçtiği satırlar ona yer açar. */
function getOffset(index: number, drag: Drag | null): number {
  if (!drag) return 0;
  if (index === drag.index) return drag.offset;
  const target = getTarget(drag);
  if (index > drag.index && index <= target) return -ROW_HEIGHT;
  if (index < drag.index && index >= target) return ROW_HEIGHT;
  return 0;
}

export function CityOrderList({ cities, onMove, onRemove, onDragChange }: Props) {
  const [drag, setDrag] = useState<Drag | null>(null);

  function startDrag(index: number, startY: number) {
    setDrag({ index, startY, offset: 0 });
    onDragChange(true);
  }

  function moveDrag(y: number) {
    if (!drag) return;
    const highest = -drag.index * ROW_HEIGHT;
    const lowest = (cities.length - 1 - drag.index) * ROW_HEIGHT;
    setDrag({ ...drag, offset: Math.min(Math.max(y - drag.startY, highest), lowest) });
  }

  function endDrag() {
    if (drag) onMove(cities[drag.index], getTarget(drag));
    setDrag(null);
    onDragChange(false);
  }

  return cities.map((city, index) => (
    <View
      key={city}
      style={[
        styles.row,
        index === drag?.index && styles.draggedRow,
        { transform: [{ translateY: getOffset(index, drag) }] },
      ]}
    >
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`${city}, ${index + 1}. sırada`}
        accessibilityActions={[
          { name: 'increment', label: 'Yukarı taşı' },
          { name: 'decrement', label: 'Aşağı taşı' },
        ]}
        onAccessibilityAction={({ nativeEvent }) =>
          onMove(city, nativeEvent.actionName === 'increment' ? index - 1 : index + 1)
        }
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={({ nativeEvent }) => startDrag(index, nativeEvent.pageY)}
        onResponderMove={({ nativeEvent }) => moveDrag(nativeEvent.pageY)}
        onResponderRelease={endDrag}
        onResponderTerminate={endDrag}
        style={styles.handle}
      >
        <MaterialIcons name="drag-handle" size={24} color={colors.textMuted} />
      </View>
      <Text numberOfLines={1} style={styles.name}>
        {city}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${city}, çıkar`}
        onPress={() => onRemove(city)}
        style={styles.remove}
      >
        <MaterialIcons name="close" size={22} color={colors.text} />
      </Pressable>
    </View>
  ));
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: ROW_HEIGHT,
    marginHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.background,
  },
  draggedRow: { zIndex: 1, borderRadius: radius.md, backgroundColor: colors.surface },
  handle: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { flex: 1, fontFamily: fonts.medium, fontSize: fontSize.title, color: colors.text },
  remove: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

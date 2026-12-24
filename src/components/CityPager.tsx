import { useEffect, useRef } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { CityScene } from './CityScene';

type Props = {
  options: (string | null)[];
  selectedCity: string | null;
  onSelect: (city: string | null) => void;
};

/** Şehir sahneleri yan yanadır; yana kaydırınca sıradaki şehir seçilir. */
export function CityPager({ options, selectedCity, onSelect }: Props) {
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const selectedIndex = Math.max(options.indexOf(selectedCity), 0);

  function showSelected() {
    scrollRef.current?.scrollTo({ x: selectedIndex * width, animated: false });
  }

  // Şehir listeden seçildiyse sahne de oraya gelir.
  useEffect(() => {
    scrollRef.current?.scrollTo({ x: selectedIndex * width, animated: false });
  }, [selectedIndex, width]);

  function handleScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    const position = nativeEvent.contentOffset.x / width;
    const index = Math.round(position);
    const isSettled = Math.abs(position - index) < 0.01;
    if (isSettled && index !== selectedIndex && index in options) onSelect(options[index]);
  }

  return (
    <ScrollView
      ref={scrollRef}
      testID="city-pager"
      horizontal
      pagingEnabled
      bounces={false}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      onContentSizeChange={showSelected}
      onScroll={handleScroll}
      style={StyleSheet.absoluteFill}
    >
      {options.map((city, index) => (
        <View key={city ?? 'all'} style={[styles.page, { width }]}>
          {/* Yalnızca görünen sahne ve komşuları çizilir. */}
          {Math.abs(index - selectedIndex) <= 1 && <CityScene city={city} />}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { height: '100%', overflow: 'hidden' },
});

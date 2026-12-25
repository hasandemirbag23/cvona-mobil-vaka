import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type RefObject } from 'react';
import type { ScrollViewInstance, ScrollViewProps } from 'react-native';

/** Parmak kenara bu kadar yaklaşınca şerit kendiliğinden kayar. */
const EDGE_SIZE = 56;
const SCROLL_STEP = 8;
const SCROLL_INTERVAL_MS = 16;

type TabLayout = { x: number; width: number };
type Drag = { index: number; target: number; offset: number; width: number };

type Options = {
  cities: string[];
  /** İki sekme arasındaki boşluk. */
  gap: number;
  scrollRef: RefObject<ScrollViewInstance | null>;
  onMove: (city: string, index: number) => void;
};

/** Şehir şeridinde basılı tutulan sekmenin yana sürüklenerek taşınması. */
export function useTabDrag({ cities, gap, scrollRef, onMove }: Options) {
  const layouts = useRef<Record<string, TabLayout>>({});
  const scroll = useRef({ x: 0, visibleWidth: 0, contentWidth: 0 });
  const finger = useRef({ startX: 0, x: 0, startScrollX: 0 });
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const [drag, setDrag] = useState<Drag | null>(null);

  useEffect(() => () => clearInterval(timer.current), []);

  function measureDrag(index: number): Drag {
    const tabs = cities.map((city) => layouts.current[city]);
    const { x, width } = tabs[index];
    const last = tabs[tabs.length - 1];
    const { startX, x: fingerX, startScrollX } = finger.current;
    const distance = fingerX - startX + scroll.current.x - startScrollX;
    const offset = Math.min(Math.max(distance, tabs[0].x - x), last.x + last.width - x - width);

    // Sekmelerin genişliği farklı: ortası geçilen her sekme bir sıra değiştirir.
    const left = x + offset;
    const right = left + width;
    const getCenter = (tab: TabLayout) => tab.x + tab.width / 2;
    const passedRight = tabs.slice(index + 1).filter((tab) => right > getCenter(tab)).length;
    const passedLeft = tabs.slice(0, index).filter((tab) => left < getCenter(tab)).length;
    return { index, target: index + passedRight - passedLeft, offset, width };
  }

  function scrollAtEdge(index: number) {
    const { x, visibleWidth, contentWidth } = scroll.current;
    const isAtLeft = finger.current.x < EDGE_SIZE;
    const isAtRight = finger.current.x > visibleWidth - EDGE_SIZE;
    if (!isAtLeft && !isAtRight) return;

    const nextX = x + (isAtLeft ? -SCROLL_STEP : SCROLL_STEP);
    scroll.current.x = Math.min(Math.max(nextX, 0), Math.max(contentWidth - visibleWidth, 0));
    scrollRef.current?.scrollTo({ x: scroll.current.x, animated: false });
    setDrag(measureDrag(index));
  }

  function startDrag(index: number, x: number) {
    finger.current = { startX: x, x, startScrollX: scroll.current.x };
    setDrag(measureDrag(index));
    // Titreşim yalnızca bir ipucu; telefon desteklemiyorsa sürükleme yine çalışır.
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    clearInterval(timer.current);
    timer.current = setInterval(() => scrollAtEdge(index), SCROLL_INTERVAL_MS);
  }

  function moveDrag(x: number) {
    if (!drag) return;
    finger.current.x = x;
    setDrag(measureDrag(drag.index));
  }

  function endDrag() {
    if (!drag) return;
    clearInterval(timer.current);
    const { index, target } = measureDrag(drag.index);
    if (target !== index) onMove(cities[index], target);
    setDrag(null);
  }

  /** Sürüklenen sekme parmağı izler, üzerinden geçtiği sekmeler ona yer açar. */
  function getOffset(index: number): number {
    if (!drag) return 0;
    if (index === drag.index) return drag.offset;
    if (index > drag.index && index <= drag.target) return -(drag.width + gap);
    if (index < drag.index && index >= drag.target) return drag.width + gap;
    return 0;
  }

  const scrollProps: ScrollViewProps = {
    scrollEnabled: !drag,
    scrollEventThrottle: 16,
    onScroll: ({ nativeEvent }) => {
      scroll.current.x = nativeEvent.contentOffset.x;
    },
    onLayout: ({ nativeEvent }) => {
      scroll.current.visibleWidth = nativeEvent.layout.width;
    },
    onContentSizeChange: (width) => {
      scroll.current.contentWidth = width;
    },
    onTouchMove: ({ nativeEvent }) => moveDrag(nativeEvent.pageX),
    onTouchEnd: endDrag,
    onTouchCancel: endDrag,
  };

  return { draggedIndex: drag?.index, layouts, scrollProps, startDrag, getOffset };
}

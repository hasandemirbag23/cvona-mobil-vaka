import { useState } from 'react';
import { LayoutAnimation, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

const COLLAPSE_AFTER = 40;

/** Liste kaydırılınca başlığı küçültür, en üste dönünce yeniden büyütür. */
export function useCollapsibleHeader(collapseDistance: number) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  function changeCollapsed(next: boolean) {
    if (next === isCollapsed) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsCollapsed(next);
  }

  function handleScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
    // Kısa listede başlık küçülünce içerik ekrana sığar, liste başa döner ve başlık
    // yeniden büyür. Bu döngüye girmemek için kısa listede başlık küçülmez.
    const hasRoom = contentSize.height - layoutMeasurement.height > collapseDistance * 2;

    if (contentOffset.y > COLLAPSE_AFTER && hasRoom) changeCollapsed(true);
    if (contentOffset.y <= 0) changeCollapsed(false);
  }

  return { isCollapsed, changeCollapsed, handleScroll };
}

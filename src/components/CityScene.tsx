import { memo, useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { sceneColors } from '@/theme/colors';
import { spacing } from '@/theme/layout';

import { landmarks } from './landmarks';

const WIDTH = 360;
const HEIGHT = 230;
const RISE_DISTANCE = 90;
const RISE_DURATION_MS = 450;

const svgProps = {
  width: '100%',
  height: '100%',
  viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
  preserveAspectRatio: 'xMidYMax slice',
} as const;

type Building = { x: number; width: number; height: number };

const distantBuildings: Building[] = [
  { x: 0, width: 50, height: 80 },
  { x: 46, width: 34, height: 104 },
  { x: 90, width: 44, height: 72 },
  { x: 140, width: 30, height: 98 },
  { x: 176, width: 50, height: 70 },
  { x: 236, width: 36, height: 104 },
  { x: 280, width: 40, height: 78 },
  { x: 318, width: 42, height: 94 },
];

const nearBuildings: Building[] = [
  { x: 0, width: 38, height: 58 },
  { x: 42, width: 46, height: 76 },
  { x: 92, width: 34, height: 50 },
  { x: 130, width: 40, height: 62 },
  { x: 176, width: 42, height: 46 },
  { x: 224, width: 38, height: 80 },
  { x: 268, width: 46, height: 56 },
  { x: 320, width: 40, height: 70 },
];

const toPath = ({ x, width, height }: Building) => `M${x} ${HEIGHT}v-${height}h${width}v${height}z`;

/** Pencerelerin yarısı yanar. Desen sabittir; sahne her çizildiğinde aynı görünür. */
function toWindowsPath({ x, width, height }: Building): string {
  const columns = Math.floor((width - 6) / 9);
  const rows = Math.floor((height - 8) / 11);
  let path = '';
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const isLit = (row * 7 + column * 5 + x) % 4 < 2;
      if (isLit) path += `M${x + 5 + column * 9} ${HEIGHT - height + 7 + row * 11}h4v5h-4z`;
    }
  }
  return path;
}

const distantPath = distantBuildings.map(toPath).join('');
const nearPath = nearBuildings.map(toPath).join('');
const windowsPath = nearBuildings.map(toWindowsPath).join('');

type Props = { city: string | null };

/** Aramada her harfte ekran yenilenir; şehir aynıysa çizim yeniden işlenmez. */
export const CityScene = memo(function CityScene({ city }: Props) {
  const sky = (city && landmarks[city]?.sky) || sceneColors.sky;

  // Yan yana duran sahneler aynı kimliği kullanırsa web'de hepsi ilk gökyüzünü alır.
  const skyId = `sky${sky.top}${sky.bottom}`.replaceAll('#', '-');

  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg {...svgProps}>
        <Defs>
          <LinearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.2" stopColor={sky.top} />
            <Stop offset="1" stopColor={sky.bottom} />
          </LinearGradient>
        </Defs>
        <Rect width={WIDTH} height={HEIGHT} fill={`url(#${skyId})`} />
        <Path d={distantPath} fill={sceneColors.distant} opacity={0.5} />
        <Path d={nearPath} fill={sceneColors.silhouette} />
        <Path d={windowsPath} fill={sceneColors.light} opacity={0.8} />
      </Svg>
      {city && landmarks[city] && <RisingLandmark key={city} city={city} />}
      <View style={styles.ground} />
    </View>
  );
});

/** Şehir değişince yapı ufuktan yükselir; değişim böylece gözden kaçmaz. */
function RisingLandmark({ city }: { city: string }) {
  const [translateY] = useState(() => new Animated.Value(RISE_DISTANCE));

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: RISE_DURATION_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [translateY]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY }] }]}>
      <Svg {...svgProps}>
        {landmarks[city].shapes.map(({ path, fill }) => (
          <Path key={path} d={path} fill={fill} />
        ))}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ground: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: spacing.xl,
    backgroundColor: sceneColors.silhouette,
  },
});

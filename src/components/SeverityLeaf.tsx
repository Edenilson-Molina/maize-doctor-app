import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { SeverityLevelKey } from '@/content/severity';

const SPOTS: [number, number][] = [
  [30, 20], [18, 34], [34, 44], [22, 52], [30, 32], [14, 46], [26, 14], [38, 30],
  [20, 24], [32, 56], [24, 40], [14, 28], [36, 18], [28, 48], [18, 16], [40, 40],
  [22, 62], [32, 38], [16, 56], [28, 26], [36, 50], [24, 30],
];

const SPOT_COUNT: Record<SeverityLevelKey, number> = {
  optimal: 0,
  watch: 0,
  mild: 3,
  moderate: 9,
  critical: SPOTS.length,
};

/**
 * Small leaf drawing whose spots grow with the damage level.
 *
 * @param {{level: SeverityLevelKey}} props Level to draw.
 * @returns {JSX.Element} The drawing.
 */
export function SeverityLeaf({ level }: { level: SeverityLevelKey }) {
  return (
    <View testID={`severity-leaf-${level}`}>
      <Svg width={44} height={60} viewBox="0 0 54 76">
        <Path
          d="M27 2 C46 18 52 44 27 74 C2 44 8 18 27 2 Z"
          fill={level === 'critical' ? '#a9b86b' : '#4c9a5f'}
        />
        <Path d="M27 6 L27 70" stroke="#dcefc9" strokeWidth={2} />
        {SPOTS.slice(0, SPOT_COUNT[level]).map(([x, y]) => (
          <Circle key={`${x}-${y}`} cx={x} cy={y} r={3} fill="#8a4a12" />
        ))}
      </Svg>
    </View>
  );
}

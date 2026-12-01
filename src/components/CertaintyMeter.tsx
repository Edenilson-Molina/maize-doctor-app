import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import type { Certainty, CertaintyKey } from '@/content/certainty';

const LEVELS: Record<CertaintyKey, number> = { low: 1, medium: 2, high: 3 };
const SEGMENTS = [1, 2, 3];

/**
 * Three-step meter that answers how sure the app is, without percentages.
 *
 * @param {{certainty: Certainty}} props Level to show.
 * @returns {JSX.Element} The question, the meter and its wording.
 */
export function CertaintyMeter({ certainty }: { certainty: Certainty }) {
  const level = LEVELS[certainty.key];

  return (
    <View className="border-t border-surface-variant pt-3 mt-1 gap-2">
      <Text className="font-body text-body-md text-on-surface-variant">
        ¿Qué tan segura está la app?
      </Text>
      <View className="flex-row items-center gap-3">
        <View className="flex-row gap-1" accessible accessibilityLabel={`Nivel ${level} de 3`}>
          {SEGMENTS.map((segment) => (
            <Animated.View
              key={segment}
              entering={FadeIn.delay(160 + segment * 120).duration(240)}
              className="rounded-sm"
              style={{
                width: 28,
                height: 12,
                backgroundColor: segment <= level ? '#1f5c40' : '#d9dadb',
              }}
            />
          ))}
        </View>
        <Text className="font-hanken-semibold text-body-lg text-on-surface">{certainty.label}</Text>
      </View>
    </View>
  );
}

import { Image, Text, View } from 'react-native';
import { Icon } from './Icon';
import { FRAMING_PHOTOS } from '@/content/classPhotos';

const EXAMPLES = [
  { key: 'good', title: 'Así sí', icon: 'check-circle', color: '#1f5c40' },
  { key: 'bad', title: 'Así no', icon: 'close-circle', color: '#93000a' },
] as const;

/**
 * Side by side picture of a close leaf and a far plant.
 *
 * @returns {JSX.Element} Both examples with their mark.
 */
export function FramingExamples() {
  return (
    <View className="flex-row gap-gutter">
      {EXAMPLES.map((example) => (
        <View key={example.key} className="flex-1 items-center">
          <Image
            source={FRAMING_PHOTOS[example.key]}
            style={{
              width: '100%',
              height: undefined,
              aspectRatio: 1,
              borderRadius: 12,
              borderWidth: 4,
              borderColor: example.color,
            }}
          />
          <View className="flex-row items-center gap-1 mt-2">
            <Icon name={example.icon} size={24} color={example.color} />
            <Text className="font-hanken-semibold text-body-lg" style={{ color: example.color }}>
              {example.title}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

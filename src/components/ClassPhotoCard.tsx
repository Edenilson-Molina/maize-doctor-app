import { Image, Text, View } from 'react-native';
import { CLASS_PHOTOS } from '@/content/classPhotos';
import { DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';

/**
 * Reference photo of a class with its name and how it looks.
 *
 * @param {{label: DiagnosisClass}} props Class to show.
 * @returns {JSX.Element} The card.
 */
export function ClassPhotoCard({ label }: { label: DiagnosisClass }) {
  const info = DIAGNOSIS_MAP[label];

  return (
    <View className="flex-1 rounded-xl overflow-hidden bg-surface-container-low">
      <Image
        source={CLASS_PHOTOS[label]}
        style={{ width: '100%', height: undefined, aspectRatio: 1 }}
        accessibilityLabel={`Foto de ejemplo: ${info.label}`}
      />
      <View className="p-2">
        <Text className="font-hanken-semibold text-body-md text-on-surface">{info.label}</Text>
        <Text className="font-body text-label-md text-on-surface-variant">{info.looks}</Text>
      </View>
    </View>
  );
}

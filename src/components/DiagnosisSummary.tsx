import { Image, Text, View, type ImageSourcePropType } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ClassPhotoCard } from './ClassPhotoCard';
import { Icon } from './Icon';
import { StatusBadge } from './StatusBadge';
import { certaintyOf, type CertaintyKey } from '@/content/certainty';
import { CLASS_PHOTOS } from '@/content/classPhotos';
import { DIAGNOSIS_CLASSES, DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';

interface DiagnosisSummaryProps {
  imageUri: string;
  label: DiagnosisClass;
  confidence: number | null;
  distribution: Record<string, number> | null;
}

const CERTAINTY_ICONS: Record<CertaintyKey, 'check-all' | 'check' | 'help-circle-outline'> = {
  high: 'check-all',
  medium: 'check',
  low: 'help-circle-outline',
};

function secondLikely(
  distribution: Record<string, number> | null,
  top: DiagnosisClass,
): DiagnosisClass | null {
  if (!distribution) return null;
  const [second] = DIAGNOSIS_CLASSES.filter((c) => c !== top && distribution[c] !== undefined).sort(
    (a, b) => distribution[b] - distribution[a],
  );
  return second ?? null;
}

/**
 * Top of a result: doubt warning, photo, name, status, certainty and the
 * comparison with reference photos.
 *
 * @param {DiagnosisSummaryProps} props Stored or fresh diagnosis.
 * @returns {JSX.Element} The summary.
 */
export function DiagnosisSummary({
  imageUri,
  label,
  confidence,
  distribution,
}: DiagnosisSummaryProps) {
  const info = DIAGNOSIS_MAP[label];
  const certainty = confidence === null ? null : certaintyOf(confidence);
  const isUnsure = certainty?.key === 'low';
  const other = isUnsure ? secondLikely(distribution, label) : null;

  return (
    <Animated.View entering={FadeInDown.duration(280)}>
      {isUnsure ? (
        <View
          className="flex-row items-center gap-3 rounded-xl p-4 mt-stack-sm"
          style={{ backgroundColor: '#ffe4c4' }}
        >
          <Icon name="help-circle" size={32} color="#6b4514" />
          <Text className="flex-1 font-body text-body-lg" style={{ color: '#4a2f0c' }}>
            La app no está segura. Tome otra foto con más luz y más cerca.
          </Text>
        </View>
      ) : null}

      <View className="mt-stack-sm rounded-xl overflow-hidden border border-surface-variant">
        <Image source={{ uri: imageUri }} style={{ width: '100%', height: 256 }} resizeMode="cover" />
      </View>

      <View className="bg-surface-container-lowest rounded-xl p-stack-md border border-surface-variant mt-stack-sm gap-2">
        <StatusBadge status={info.status} />
        <Text className="font-hanken-bold text-[32px] leading-10 text-on-surface">{info.label}</Text>
        <Text className="font-body text-body-lg text-on-surface-variant">{info.looks}</Text>
        {certainty ? (
          <View className="flex-row items-center gap-2">
            <Icon name={CERTAINTY_ICONS[certainty.key]} size={24} color="#1f5c40" />
            <Text className="font-hanken-semibold text-body-lg text-on-surface">
              {certainty.label}
            </Text>
          </View>
        ) : null}
      </View>

      <Text className="font-hanken-semibold text-headline-sm text-on-surface mt-stack-md mb-2">
        {other ? 'Puede ser una de estas dos' : 'Compare con su hoja'}
      </Text>
      {other ? (
        <View className="flex-row gap-gutter">
          <ClassPhotoCard label={label} />
          <ClassPhotoCard label={other} />
        </View>
      ) : (
        <View className="flex-row gap-gutter">
          <ComparedPhoto source={{ uri: imageUri }} caption="Su hoja" />
          <ComparedPhoto source={CLASS_PHOTOS[label]} caption="Ejemplo" />
        </View>
      )}
    </Animated.View>
  );
}

function ComparedPhoto({
  source,
  caption,
}: {
  source: ImageSourcePropType;
  caption: string;
}) {
  return (
    <View className="flex-1 items-center">
      <Image source={source} style={{ width: '100%', height: undefined, aspectRatio: 1, borderRadius: 12 }} />
      <Text className="font-body text-body-md text-on-surface mt-1">{caption}</Text>
    </View>
  );
}

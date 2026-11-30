import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DiagnosisSummary } from '@/components/DiagnosisSummary';
import { FramingExamples } from '@/components/FramingExamples';
import { Icon } from '@/components/Icon';
import { ScanFacts } from '@/components/ScanFacts';
import { SeverityGuide } from '@/components/SeverityGuide';
import { certaintyOf } from '@/content/certainty';
import type { ScanStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<ScanStackParamList, 'ScanResult'>;

export function ScanResult({ route, navigation }: Props) {
  const {
    imageUri,
    label,
    confidence,
    distribution,
    isUnrecognized,
    temperature,
    humidity,
    createdAt,
    lat,
    lon,
  } = route.params;

  if (isUnrecognized) {
    return (
      <ScrollView
        className="flex-1 bg-background"
        contentContainerClassName="px-container-padding pb-6"
      >
        <View className="mt-stack-sm rounded-xl overflow-hidden border border-surface-variant">
          <Image
            source={{ uri: imageUri }}
            style={{ width: '100%', height: 256 }}
            resizeMode="cover"
          />
        </View>

        <View
          className="bg-surface-container-lowest rounded-xl p-stack-md border border-surface-variant mt-stack-md items-center"
          style={{ borderTopWidth: 4, borderTopColor: '#93000a' }}
        >
          <Icon name="image-search-outline" size={48} color="#93000a" />
          <Text className="font-hanken-bold text-headline-md text-on-surface mt-3 text-center">
            No se ve bien
          </Text>
          <Text className="font-body text-body-lg text-on-surface mt-2 text-center">
            No se ve una hoja de maíz. Acérquese más y busque buena luz.
          </Text>
        </View>

        <View className="mt-stack-md">
          <FramingExamples />
        </View>

        <RetakeButton onPress={() => navigation.goBack()} />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-container-padding pb-6"
    >
      <DiagnosisSummary
        imageUri={imageUri}
        label={label}
        confidence={confidence}
        distribution={distribution}
      />
      <SeverityGuide label={label} isUnsure={certaintyOf(confidence).key === 'low'} />
      <ScanFacts
        label={label}
        createdAt={new Date(createdAt)}
        temperature={temperature}
        humidity={humidity}
        hasPlace={lat != null && lon != null}
      />
      <RetakeButton onPress={() => navigation.goBack()} />
    </ScrollView>
  );
}

function RetakeButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Tomar otra foto"
      className="bg-primary rounded-full min-h-touch-target py-3 items-center justify-center flex-row gap-2 mt-stack-md"
    >
      <Icon name="camera" size={24} color="#ffffff" />
      <Text className="font-hanken-semibold text-body-lg text-on-primary">Tomar otra foto</Text>
    </Pressable>
  );
}

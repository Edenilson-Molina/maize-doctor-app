import { useCallback } from 'react';
import { View, Text, ScrollView, Pressable, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  AUTHORS,
  DATA_CHANGES_NOTICE,
  DATA_SOURCES,
  MODEL_LICENSE_URL,
  MODEL_NOTICE,
  OWNERSHIP_NOTICE,
  PHOTO_CHANGES_NOTICE,
  PHOTO_CREDITS,
} from '@/content/licenses';
import { useHardwareBack } from '@/navigation/useHardwareBack';
import type { AppTabParamList } from '@/navigation/types';

function SectionTitle({ children }: { children: string }) {
  return (
    <Text className="font-hanken-semibold text-headline-sm text-primary mb-2 mt-6">{children}</Text>
  );
}

function Notices() {
  return (
    <View>
      <SectionTitle>Propiedad</SectionTitle>
      <Text className="font-body text-body-md text-on-surface">{OWNERSHIP_NOTICE}</Text>
      <Text className="font-body text-body-md text-on-surface-variant mt-2">
        Autores: {AUTHORS}.
      </Text>

      <SectionTitle>Modelo de diagnóstico</SectionTitle>
      <Text className="font-body text-body-md text-on-surface">{MODEL_NOTICE}</Text>
      <Pressable
        className="justify-center min-h-touch-target"
        onPress={() => Linking.openURL(MODEL_LICENSE_URL)}
        accessibilityRole="link"
        accessibilityLabel="Ver licencia del modelo"
      >
        <Text className="font-body text-body-md text-primary underline">
          Ver licencia del modelo
        </Text>
      </Pressable>

      <SectionTitle>Datos de entrenamiento</SectionTitle>
      <Text className="font-body text-body-md text-on-surface-variant mb-2">
        {DATA_CHANGES_NOTICE}
      </Text>
      {DATA_SOURCES.map((source) => (
        <Pressable
          key={source.url}
          className="py-3 border-b border-outline-variant"
          onPress={() => Linking.openURL(source.url)}
          accessibilityRole="link"
        >
          <Text className="font-body text-body-md text-on-surface">{source.name}</Text>
          <Text className="font-body text-label-md text-on-surface-variant">
            {source.author} · {source.license}
          </Text>
        </Pressable>
      ))}

      <SectionTitle>Fotos de ejemplo</SectionTitle>
      <Text className="font-body text-body-md text-on-surface-variant mb-2">
        {PHOTO_CHANGES_NOTICE}
      </Text>
      {PHOTO_CREDITS.map((credit) => (
        <Pressable
          key={credit.url}
          className="py-3 border-b border-outline-variant"
          onPress={() => Linking.openURL(credit.url)}
          accessibilityRole="link"
        >
          <Text className="font-body text-label-md text-on-surface-variant">
            {credit.source} · {credit.author} · {credit.license}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function LicensesScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<AppTabParamList>>();
  useHardwareBack(useCallback(() => navigation.navigate('Profile'), [navigation]));

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-container-padding pb-16"
    >
      <Notices />
      <Pressable
        className="justify-center min-h-touch-target mt-6"
        onPress={() => navigation.navigate('OpenSourceLicenses')}
        accessibilityRole="link"
        accessibilityLabel="Licencias de código abierto"
      >
        <Text className="font-body text-body-md text-primary underline">
          Licencias de código abierto
        </Text>
      </Pressable>
    </ScrollView>
  );
}

import { useState } from 'react';
import { View, Text, FlatList, Pressable, Linking } from 'react-native';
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
import licenses from '@/content/thirdPartyLicenses.json';

type LibraryLicense = (typeof licenses.packages)[number];

function SectionTitle({ children }: { children: string }) {
  return (
    <Text className="font-hanken-semibold text-headline-sm text-primary mb-2 mt-6">{children}</Text>
  );
}

function LibraryRow({ library }: { library: LibraryLicense }) {
  const [isOpen, setIsOpen] = useState(false);
  const body =
    library.text === null
      ? `Licencia ${library.license}. El paquete no incluye el texto de la licencia.`
      : licenses.texts[library.text];

  return (
    <View className="border-b border-outline-variant">
      <Pressable
        className="flex-row items-center justify-between py-3 min-h-touch-target"
        onPress={() => setIsOpen((open) => !open)}
        accessibilityRole="button"
        accessibilityLabel={`${library.name} ${library.version}`}
        accessibilityState={{ expanded: isOpen }}
      >
        <Text className="font-inter text-body-md text-on-surface flex-1 mr-3">{library.name}</Text>
        <Text className="font-jetbrains text-label-md text-on-surface-variant">
          {library.license}
        </Text>
      </Pressable>
      {isOpen ? (
        <Text className="font-jetbrains text-label-md text-on-surface-variant pb-3">{body}</Text>
      ) : null}
    </View>
  );
}

function Notices() {
  return (
    <View>
      <SectionTitle>Propiedad</SectionTitle>
      <Text className="font-inter text-body-md text-on-surface">{OWNERSHIP_NOTICE}</Text>
      <Text className="font-inter text-body-md text-on-surface-variant mt-2">
        Autores: {AUTHORS}.
      </Text>

      <SectionTitle>Modelo de diagnóstico</SectionTitle>
      <Text className="font-inter text-body-md text-on-surface">{MODEL_NOTICE}</Text>
      <Pressable
        className="justify-center min-h-touch-target"
        onPress={() => Linking.openURL(MODEL_LICENSE_URL)}
        accessibilityRole="link"
        accessibilityLabel="Ver licencia del modelo"
      >
        <Text className="font-inter text-body-md text-primary underline">
          Ver licencia del modelo
        </Text>
      </Pressable>

      <SectionTitle>Datos de entrenamiento</SectionTitle>
      <Text className="font-inter text-body-md text-on-surface-variant mb-2">
        {DATA_CHANGES_NOTICE}
      </Text>
      {DATA_SOURCES.map((source) => (
        <Pressable
          key={source.url}
          className="py-3 border-b border-outline-variant"
          onPress={() => Linking.openURL(source.url)}
          accessibilityRole="link"
        >
          <Text className="font-inter text-body-md text-on-surface">{source.name}</Text>
          <Text className="font-jetbrains text-label-md text-on-surface-variant">
            {source.author} · {source.license}
          </Text>
        </Pressable>
      ))}

      <SectionTitle>Fotos de ejemplo</SectionTitle>
      <Text className="font-inter text-body-md text-on-surface-variant mb-2">
        {PHOTO_CHANGES_NOTICE}
      </Text>
      {PHOTO_CREDITS.map((credit) => (
        <Pressable
          key={credit.url}
          className="py-3 border-b border-outline-variant"
          onPress={() => Linking.openURL(credit.url)}
          accessibilityRole="link"
        >
          <Text className="font-jetbrains text-label-md text-on-surface-variant">
            {credit.source} · {credit.author} · {credit.license}
          </Text>
        </Pressable>
      ))}

      <SectionTitle>Librerías y tipografías</SectionTitle>
    </View>
  );
}

export function LicensesScreen() {
  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerClassName="px-container-padding pb-16"
      data={licenses.packages}
      keyExtractor={(library) => `${library.name}@${library.version}`}
      ListHeaderComponent={Notices}
      renderItem={({ item }) => <LibraryRow library={item} />}
    />
  );
}

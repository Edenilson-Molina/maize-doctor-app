import { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import licenses from '@/content/thirdPartyLicenses.json';
import { useHardwareBack } from '@/navigation/useHardwareBack';
import type { AppTabParamList } from '@/navigation/types';

type LibraryLicense = (typeof licenses.packages)[number];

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
        <Text className="font-body text-body-md text-on-surface flex-1 mr-3">{library.name}</Text>
        <Text className="font-body text-label-md text-on-surface-variant">{library.license}</Text>
      </Pressable>
      {isOpen ? (
        <Text className="font-body text-label-md text-on-surface-variant pb-3">{body}</Text>
      ) : null}
    </View>
  );
}

export function OpenSourceLicensesScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<AppTabParamList>>();
  useHardwareBack(useCallback(() => navigation.navigate('Licenses'), [navigation]));

  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerClassName="px-container-padding pb-16"
      data={licenses.packages}
      keyExtractor={(library) => `${library.name}@${library.version}`}
      renderItem={({ item }) => <LibraryRow library={item} />}
    />
  );
}

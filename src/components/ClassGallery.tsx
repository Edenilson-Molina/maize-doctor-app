import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { ClassPhotoCard } from './ClassPhotoCard';
import { CLASS_PHOTOS } from '@/content/classPhotos';
import { DIAGNOSIS_CLASSES, DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';

/**
 * Horizontal strip with a photo of everything the app can recognise. Tapping
 * one opens it large.
 *
 * @returns {JSX.Element} The strip and its enlarged view.
 */
export function ClassGallery() {
  const [open, setOpen] = useState<DiagnosisClass | null>(null);

  return (
    <View className="mb-6">
      <Text className="font-hanken-semibold text-headline-sm text-primary mb-3">
        ¿Qué puede reconocer la app?
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {DIAGNOSIS_CLASSES.map((label) => (
          <Pressable
            key={label}
            onPress={() => setOpen(label)}
            accessibilityRole="button"
            accessibilityLabel={`Ver ejemplo de ${DIAGNOSIS_MAP[label].label}`}
            className="mr-3 w-28"
          >
            <Image
              source={CLASS_PHOTOS[label]}
              style={{ width: '100%', height: undefined, aspectRatio: 1, borderRadius: 14 }}
            />
            <Text className="font-body text-label-md text-on-surface text-center mt-1">
              {DIAGNOSIS_MAP[label].label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {open ? (
        <Modal visible transparent animationType="fade" onRequestClose={() => setOpen(null)}>
          <View className="flex-1 justify-center bg-black/70 px-container-padding">
            <View className="bg-surface-container-lowest rounded-2xl p-4 gap-stack-sm">
              <View className="flex-row">
                <ClassPhotoCard label={open} />
              </View>
              <Pressable
                onPress={() => setOpen(null)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar ejemplo"
                className="bg-primary rounded-full min-h-touch-target py-3 items-center justify-center"
              >
                <Text className="font-hanken-semibold text-body-lg text-on-primary">Cerrar</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';
import { AppDialog, type DialogTone } from '@/components/AppDialog';
import { ClassPhotoCard } from '@/components/ClassPhotoCard';
import { ClassPicker } from '@/components/ClassPicker';
import { Icon } from '@/components/Icon';
import { savePhotoFile } from '@/data/scanStorage';
import {
  createDatasetContribution,
  getContributionCount,
} from '@/data/queries/datasetContributionQueries';
import { trySyncNow } from '@/api/syncQueue';
import { describeSyncOutcome, toneForOutcome } from '@/api/syncMessages';
import type { HomeStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Contribute'>;

export function Contribute({ navigation }: Props) {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [label, setLabel] = useState<DiagnosisClass | null>(null);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [contributionCount, setContributionCount] = useState(0);

  useEffect(() => {
    getContributionCount().then(setContributionCount);
  }, []);

  async function handleTakePhoto() {
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  }

  async function handlePickFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  }

  const [dialog, setDialog] = useState<{ title: string; body: string; tone: DialogTone } | null>(
    null
  );

  async function handleSubmit() {
    if (!imageUri || !label || isSubmitting) return;
    setIsConfirming(false);
    setIsSubmitting(true);
    try {
      const finalUri = await savePhotoFile(imageUri, 'contributions', 'contribution');
      await createDatasetContribution({ imageUri: finalUri, label, note: note.trim() || null });

      let outcome = { status: 'nothing-pending', synced: 0, failed: 0 } as Awaited<
        ReturnType<typeof trySyncNow>
      >;
      try {
        outcome = await trySyncNow();
      } catch {
        outcome = { status: 'partial', synced: 0, failed: 1 };
      }

      const message = describeSyncOutcome(outcome);
      setDialog({ title: message.title, body: message.body, tone: toneForOutcome(outcome) });
    } finally {
      setIsSubmitting(false);
    }
  }

  const canSubmit = !!imageUri && !!label && !isSubmitting;
  const submitText = !imageUri
    ? 'Falta la foto'
    : !label
      ? 'Falta elegir qué tiene la hoja'
      : 'Enviar foto';

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-container-padding pb-6"
    >
      <View className="mt-stack-sm">
        <Text className="font-hanken-bold text-headline-md text-primary">Ayúdenos con sus fotos</Text>
        <Text className="font-body text-body-lg text-on-surface mt-2">
          Con sus fotos la app aprende a reconocer mejor.
        </Text>
      </View>

      <Pressable
        onPress={handleTakePhoto}
        accessibilityRole="button"
        accessibilityLabel="Tomar foto"
        className="mt-stack-md rounded-xl border-2 border-dashed border-outline bg-surface-container-lowest items-center justify-center overflow-hidden"
        style={{ height: 240 }}
      >
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        ) : (
          <View className="items-center px-6">
            <Icon name="camera-plus-outline" size={48} color="#012d1d" />
            <Text className="font-hanken-semibold text-headline-sm text-primary mt-2">
              Tomar foto
            </Text>
          </View>
        )}
      </Pressable>

      <Pressable
        onPress={handlePickFromGallery}
        accessibilityRole="button"
        accessibilityLabel="Elegir de galería"
        className="mt-2 items-center justify-center min-h-touch-target"
      >
        <Text className="font-hanken-semibold text-body-lg text-primary underline">
          Elegir de mis fotos
        </Text>
      </Pressable>

      <Text className="font-hanken-semibold text-headline-sm text-on-surface mt-stack-md mb-2">
        ¿Qué tiene la hoja?
      </Text>
      <ClassPicker selected={label} onSelect={setLabel} />
      <TextInput
        className="bg-surface-container-lowest border border-outline rounded-lg p-3 mt-2 font-body text-body-md text-on-surface"
        placeholder="Si quiere, cuéntenos más"
        placeholderTextColor="#414844"
        value={note}
        onChangeText={setNote}
        multiline
        numberOfLines={3}
        textAlignVertical="top"
      />

      <Text className="font-body text-body-md text-on-surface mt-stack-md">
        La foto se guarda en este teléfono y, si usted tiene cuenta, se envía para mejorar la app. No se envía su ubicación.
      </Text>
      {contributionCount > 0 ? (
        <Text className="font-body text-body-md text-on-surface-variant mt-2">
          {`Ya envió ${contributionCount} ${contributionCount === 1 ? 'foto' : 'fotos'} desde este teléfono.`}
        </Text>
      ) : null}

      <Pressable
        onPress={() => setIsConfirming(true)}
        disabled={!canSubmit}
        accessibilityRole="button"
        accessibilityLabel="Enviar foto"
        accessibilityState={{ disabled: !canSubmit }}
        className="bg-primary rounded-full min-h-touch-target py-3 items-center justify-center flex-row gap-2 mt-stack-md"
        style={{ opacity: canSubmit ? 1 : 0.6 }}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <>
            <Icon name="cloud-upload-outline" size={22} color="#ffffff" />
            <Text className="font-hanken-semibold text-body-lg text-on-primary">{submitText}</Text>
          </>
        )}
      </Pressable>
      <Text className="font-body text-body-md text-center text-on-surface-variant mt-2">
        Gracias. Su foto ayuda a mejorar la app.
      </Text>
      {imageUri && label ? (
        <AppDialog
          visible={isConfirming}
          title="¿Enviar su foto?"
          body={`Usted eligió: ${DIAGNOSIS_MAP[label].label}.`}
          confirmLabel="Sí, enviar"
          onDismiss={handleSubmit}
          onCancel={() => setIsConfirming(false)}
        >
          <View className="flex-row gap-2 mt-3">
            <View className="flex-1 rounded-xl overflow-hidden bg-surface-container-low">
              <Image
                source={{ uri: imageUri }}
                style={{ width: '100%', aspectRatio: 1 }}
                accessibilityLabel="Su foto"
              />
              <Text className="font-hanken-semibold text-body-md text-on-surface p-2">Su foto</Text>
            </View>
            <ClassPhotoCard label={label} />
          </View>
        </AppDialog>
      ) : null}
      <AppDialog
        visible={dialog !== null}
        title={dialog?.title ?? ''}
        body={dialog?.body ?? ''}
        tone={dialog?.tone ?? 'info'}
        onDismiss={() => {
          setDialog(null);
          navigation.goBack();
        }}
      />
    </ScrollView>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { CameraView, useCameraPermissions, type FlashMode } from 'expo-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import { FramingExamples } from '@/components/FramingExamples';
import { Icon } from '@/components/Icon';
import { LeafOverlay } from './LeafOverlay';
import { savePhotoFile } from '@/data/scanStorage';
import { createScan, updateScanResult } from '@/data/queries/scanQueries';
import { getInferenceEngine } from '@/ml';
import { dumpMetrics, measure } from '@/lib/metrics';
import { logger } from '@/lib/logger';
import { cropPhotoToOverlay } from '@/utils/cropOverlay';
import { getLocationCoordinates, extractExifCoordinates, type Coordinates } from '@/utils/location';
import type { ScanStackParamList } from '@/navigation/types';
import { getLatestWeather } from '@/services/weather/weatherService';

type Props = NativeStackScreenProps<ScanStackParamList, 'ScanCamera'>;

const HELP_SEEN_KEY = 'doctor_maiz_camera_help_seen';

export function ScanScreen({ navigation }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [flash, setFlash] = useState<FlashMode>('off');
  const [isSaving, setIsSaving] = useState(false);
  const [scanError, setScanError] = useState(false);
  const [viewDimensions, setViewDimensions] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [isHelpVisible, setIsHelpVisible] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  useEffect(() => {
    SecureStore.getItemAsync(HELP_SEEN_KEY)
      .then((seen) => setIsHelpVisible(!seen))
      .catch((error) => logger.warn('No se pudo leer si la ayuda ya se vio', error));
  }, []);

  function closeHelp() {
    setIsHelpVisible(false);
    SecureStore.setItemAsync(HELP_SEEN_KEY, '1').catch((error) =>
      logger.warn('No se pudo recordar que la ayuda ya se vio', error),
    );
  }

  async function persistScan(imageUri: string, coords?: Coordinates | null) {
    setIsSaving(true);
    setScanError(false);
    try {
      await measure('pipeline', () => runScanPipeline(imageUri, coords));
    } catch {
      // runScanPipeline already surfaced the error; measure only re-throws it.
    } finally {
      // Emits the running summary after every scan so a device test run can be read
      // straight off `adb logcat` without instrumenting anything else.
      dumpMetrics();
      setIsSaving(false);
    }
  }

  /**
   * Saves the photo, runs inference and stores the result.
   *
   * Split out of `persistScan` so the whole capture-to-stored-result path can be
   * timed as one 'pipeline' measurement.
   *
   * @param {string} imageUri Source image to analyse.
   * @param {Coordinates | null} [coords] Optional GPS coordinates where photo was captured.
   * @returns {Promise<void>} Resolves once the scan is stored and navigation happened.
   */
  async function runScanPipeline(imageUri: string, coords?: Coordinates | null) {
    const env = getLatestWeather();
    const envTemp = env.source !== 'offline_default' ? env.temperature : null;
    const envHumidity = env.source !== 'offline_default' ? env.humidity : null;

    // Inference runs first so a rejected photo never reaches storage: no record and no
    // saved image. Only accepted photos are persisted.
    let result: Awaited<ReturnType<ReturnType<typeof getInferenceEngine>['predict']>>;
    try {
      result = await getInferenceEngine().predict(imageUri);
    } catch (error) {
      logger.error('No se pudo analizar la foto', error);
      setScanError(true);
      throw error;
    }

    if (result.isUnrecognized) {
      navigation.navigate('ScanResult', {
        imageUri,
        label: result.label,
        confidence: result.confidence,
        distribution: result.distribution,
        isUnrecognized: true,
        temperature: envTemp,
        humidity: envHumidity,
        createdAt: Date.now(),
        lat: coords?.latitude ?? null,
        lon: coords?.longitude ?? null,
      });
      return;
    }

    // The record is created with its full result in one write. Creating it empty and
    // filling it in afterwards left a window where an app closed mid-analysis kept an
    // accepted scan with no label, which every list hides.
    const scan = await createScan({
      imageUri,
      label: result.label,
      confidence: result.confidence,
      distribution: result.distribution,
      lat: coords?.latitude ?? null,
      lon: coords?.longitude ?? null,
      ...(envTemp !== null ? { temperature: envTemp } : {}),
      ...(envHumidity !== null ? { humidity: envHumidity } : {}),
    });

    // Storing the photo re-encodes a full-resolution JPEG and dominated the pipeline,
    // yet the model never reads that file - it works from the camera's own capture. So
    // it runs in the background and the record is repointed once it lands; until then
    // the scan stays usable from the camera URI.
    const storedImage = savePhotoFile(imageUri).catch((error) => {
      logger.error(`No se pudo guardar la imagen del escaneo ${scan.id}`, error);
      return null;
    });

    navigation.navigate('ScanResult', {
      imageUri,
      label: result.label,
      confidence: result.confidence,
      distribution: result.distribution,
      isUnrecognized: false,
      temperature: envTemp,
      humidity: envHumidity,
      createdAt: Date.now(),
      lat: coords?.latitude ?? null,
      lon: coords?.longitude ?? null,
    });

    const storedUri = await storedImage;
    if (storedUri) {
      await updateScanResult(scan, result, storedUri);
    }
  }

  async function handleCapture() {
    if (!cameraRef.current || isSaving) return;
    // Launch GPS retrieval concurrently with photo capture to minimize perceived latency
    const locationPromise = getLocationCoordinates();
    const photo = await cameraRef.current.takePictureAsync();
    if (photo?.uri) {
      let imageUri = photo.uri;
      if (photo.width && photo.height) {
        try {
          imageUri = await cropPhotoToOverlay(
            photo.uri,
            photo.width,
            photo.height,
            viewDimensions.width,
            viewDimensions.height,
          );
        } catch (error) {
          logger.warn('No se pudo recortar la foto al marco, usando captura completa', error);
        }
      }
      const coords = await locationPromise;
      await persistScan(imageUri, coords);
    }
  }

  async function handlePickFromGallery() {
    if (isSaving) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
      exif: true,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      let coords = extractExifCoordinates(asset.exif);
      if (!coords) {
        coords = await getLocationCoordinates();
      }
      await persistScan(asset.uri, coords);
    }
  }

  if (!permission) {
    return <View className="flex-1 bg-black" />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-background items-center justify-center px-container-padding">
        <Icon name="camera-off" size={48} color="#414844" />
        <Text className="font-hanken-semibold text-headline-md text-on-surface mt-stack-sm text-center">
          Acceso a la cámara requerido
        </Text>
        <Text className="font-body text-body-md text-on-surface-variant mt-2 text-center">
          DoctorMaíz necesita la cámara para escanear hojas de maíz.
        </Text>
        <Pressable
          onPress={requestPermission}
          className="bg-primary-container rounded-full px-8 py-3 mt-stack-md"
        >
          <Text className="font-body font-medium text-white">
            Permitir acceso a la cámara
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing="back"
        flash={flash}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setViewDimensions({ width, height });
        }}
      >
        <View className="flex-1 items-center justify-center">
          <LeafOverlay isAnalyzing={isSaving} />
        </View>

        <View className="absolute top-4 left-container-padding right-24">
          <View className="bg-black/75 px-4 py-3 rounded-xl">
            <Text className="font-hanken-semibold text-body-lg text-white">
              Acérquese hasta que la hoja llene la pantalla
            </Text>
          </View>
        </View>

        <View className="absolute top-4 right-3 gap-stack-sm">
          <CameraButton
            icon={flash === 'off' ? 'flash-off' : 'flash'}
            title="Luz"
            onPress={() => setFlash((current) => (current === 'off' ? 'on' : 'off'))}
          />
          <CameraButton icon="help-circle-outline" title="Ayuda" onPress={() => setIsHelpVisible(true)} />
        </View>

        {isSaving || scanError ? (
          <View className="absolute bottom-36 left-0 right-0 items-center px-container-padding">
            <View className="bg-black/80 px-5 py-3 rounded-2xl">
              <Text className="font-body text-body-lg text-white text-center">
                {isSaving ? 'Analizando hoja…' : 'No se pudo. Tome la foto otra vez con más luz.'}
              </Text>
            </View>
          </View>
        ) : null}

        <View className="absolute bottom-0 left-0 right-0 h-32 flex-row items-center justify-around px-container-padding bg-black/40">
          <Pressable
            onPress={handlePickFromGallery}
            disabled={isSaving}
            accessibilityRole="button"
            accessibilityLabel="Elegir de galería"
            className="w-20 items-center gap-1"
          >
            <View className="w-12 h-12 rounded-xl border border-white/60 items-center justify-center">
              <Icon name="image-multiple" size={24} color="#ffffff" />
            </View>
            <Text className="font-body text-label-md text-white">Mis fotos</Text>
          </Pressable>

          <Pressable
            onPress={handleCapture}
            disabled={isSaving}
            accessibilityRole="button"
            accessibilityLabel="Tomar foto"
            className="w-20 h-20 rounded-full border-4 border-white items-center justify-center"
          >
            {isSaving ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <View className="w-full h-full bg-white rounded-full" />
            )}
          </Pressable>

          <View className="w-20" />
        </View>
      </CameraView>

      {isHelpVisible ? (
        <View className="absolute inset-0 bg-black/85">
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }}
          >
            <View className="bg-surface-container-lowest rounded-2xl p-stack-md gap-stack-md">
              <Text className="font-hanken-bold text-headline-md text-on-surface text-center">
                ¿Cómo tomar la foto?
              </Text>
              <FramingExamples />
              <Text className="font-body text-body-lg text-on-surface text-center">
                Acérquese hasta que la hoja llene la pantalla y busque buena luz.
              </Text>
              <Pressable
                onPress={closeHelp}
                accessibilityRole="button"
                accessibilityLabel="Entendido"
                className="bg-primary rounded-full min-h-touch-target py-3 items-center justify-center"
              >
                <Text className="font-hanken-semibold text-body-lg text-on-primary">Entendido</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

function CameraButton({
  icon,
  title,
  onPress,
}: {
  icon: 'flash' | 'flash-off' | 'help-circle-outline';
  title: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      className="w-16 min-h-touch-target py-1 rounded-2xl bg-black/60 items-center justify-center"
    >
      <Icon name={icon} size={24} color="#ffffff" />
      <Text className="font-body text-label-md text-white">{title}</Text>
    </Pressable>
  );
}

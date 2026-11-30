import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { hasNativeModule, database } from '@/data/database';
import { Q } from '@nozbe/watermelondb';
import { DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';
import { Icon } from '@/components/Icon';
import { ScanThumbnail } from '@/components/ScanThumbnail';
import { FieldCoverageMap, type MapScan } from '@/components/FieldCoverageMap';
import { getMockScans } from '@/data/mockData';
import { useAuth } from '@/auth/AuthContext';
import type { HomeStackParamList, AppTabParamList } from '@/navigation/types';
import { useWeather } from '@/services/weather/useWeather';
import { AgroclimaticModal } from '@/components/AgroclimaticModal';
import { ClassGallery } from '@/components/ClassGallery';
import { StatusBadge } from '@/components/StatusBadge';
import { getAgroclimaticGuidance } from '@/services/weather/weatherService';
import type { AgroclimaticMetric, WeatherData } from '@/services/weather/weatherTypes';

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeMain'>;

interface ScanSummary {
  id: string;
  label: DiagnosisClass;
  confidence: number;
  createdAt: number;
  imageUri: string | null;
}

export function HomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const tabNavigation = useNavigation<BottomTabNavigationProp<AppTabParamList>>();
  const { weather, refreshWeather } = useWeather();
  const [selectedMetric, setSelectedMetric] = useState<AgroclimaticMetric | null>(null);
  const [recentScans, setRecentScans] = useState<ScanSummary[]>([]);
  const [geoScans, setGeoScans] = useState<MapScan[]>([]);
  const [totalScans, setTotalScans] = useState(0);

  useEffect(() => {
    if (!hasNativeModule) {
      const mocks = getMockScans();
      setTotalScans(mocks.length);
      setRecentScans(
        mocks.slice(0, 4).map((s) => ({
          id: s.id,
          label: s.label,
          confidence: s.confidence,
          createdAt: s.createdAt,
          imageUri: null,
        })),
      );
      setGeoScans(
        mocks
          .filter((s) => typeof s.lat === 'number' && typeof s.lon === 'number')
          .map((s) => ({
            id: s.id,
            label: s.label,
            confidence: s.confidence,
            createdAt: s.createdAt,
            lat: s.lat,
            lon: s.lon,
            imageUri: null,
          })),
      );
      return;
    }

    // Observed queries keep the home counters, recent cards and map in step with the
    // database. A one-time fetch left them stale until the app restarted, because this
    // screen stays mounted when the user switches tabs.
    const col = database!.collections.get('scans');
    const subscriptions = [
      col.query().observe().subscribe((all) => setTotalScans(all.length)),
      col
        .query(Q.sortBy('created_at', Q.desc), Q.take(4))
        .observe()
        .subscribe((recent: any[]) =>
          setRecentScans(
            recent
              .filter((s) => s.label !== null)
              .map((s) => ({
                id: s.id,
                label: s.label as DiagnosisClass,
                confidence: s.confidence ?? 0,
                createdAt: (s._raw as any).created_at as number,
                imageUri: s.imageUri?.startsWith('dev://') ? null : s.imageUri,
              })),
          ),
        ),
      col
        .query(
          Q.where('lat', Q.notEq(null)),
          Q.where('lon', Q.notEq(null)),
          Q.sortBy('created_at', Q.desc),
          Q.take(50),
        )
        .observe()
        .subscribe((withCoords: any[]) => {
          const mapped = withCoords
            .filter((s) => s.label !== null && s.lat !== null && s.lon !== null)
            .map((s) => ({
              id: s.id,
              label: s.label as DiagnosisClass,
              confidence: s.confidence ?? 0,
              createdAt: (s._raw as any).created_at as number,
              lat: s.lat,
              lon: s.lon,
              imageUri: s.imageUri?.startsWith('dev://') ? null : s.imageUri,
            }));

          setGeoScans(mapped);
        }),
    ];
    return () => subscriptions.forEach((sub) => sub.unsubscribe());
  }, []);

  const userName = user?.name?.split(' ')[0] ?? 'Agricultor';

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-container-padding pb-6"
    >
      {/* Greeting */}
      <View className="mt-4 mb-2">
        <Text className="font-hanken-bold text-[28px] leading-9 text-primary">
          Hola, {userName}
        </Text>
      </View>

      <Pressable
        onPress={() => tabNavigation.navigate('Scan')}
        accessibilityRole="button"
        accessibilityLabel="Revisar una hoja"
        className="bg-primary-container rounded-3xl p-8 items-center my-4 shadow-lg"
      >
        <Icon name="camera" size={56} color="#ffffff" />
        <Text className="font-hanken-bold text-headline-md text-white mt-3">Revisar una hoja</Text>
        <Text className="font-inter text-body-md text-white text-center mt-1">
          Tome una foto y sepa qué tiene su maíz
        </Text>
      </Pressable>

      <ClassGallery />

      <View className="flex-row mb-4">
        <WeatherCard metric="temperature" weather={weather} onPress={setSelectedMetric} />
        <View className="w-gutter" />
        <WeatherCard metric="humidity" weather={weather} onPress={setSelectedMetric} />
      </View>
      <View className="flex-row mb-3">
        <WeatherCard metric="soil" weather={weather} onPress={setSelectedMetric} />
        <View className="w-gutter" />
        <WeatherCard metric="wind" weather={weather} onPress={setSelectedMetric} />
      </View>

      <Pressable
        onPress={() => setSelectedMetric('temperature')}
        accessibilityRole="button"
        accessibilityLabel="Ver cómo está el tiempo para su maíz"
        testID="weather-status-badge"
        className="items-center justify-center mb-6 min-h-touch-target self-center px-4"
      >
        <Text className="font-inter text-body-md text-on-surface-variant">
          {weather.source === 'live'
            ? 'Tiempo de hoy'
            : weather.source === 'cached'
              ? 'Sin internet: dato antiguo'
              : 'Sin internet'}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate('Contribute')}
        accessibilityRole="button"
        accessibilityLabel="Ayúdenos con sus fotos"
        className="flex-row items-center rounded-xl p-5 mb-6"
        style={{ backgroundColor: '#00452e' }}
      >
        <View className="rounded-full p-3 mr-4" style={{ backgroundColor: '#b1f0ce' }}>
          <Icon name="camera-plus" size={28} color="#002d1c" />
        </View>
        <View className="flex-1">
          <Text className="font-hanken-semibold text-headline-sm text-white">
            Ayúdenos con sus fotos
          </Text>
          <Text className="font-inter text-body-md text-white mt-0.5">
            Con sus fotos la app aprende a reconocer mejor.
          </Text>
        </View>
        <Icon name="chevron-right" size={24} color="#ffffff" />
      </Pressable>

      {/* Recent Scans */}
      <View className="flex-row justify-between items-end mb-3">
        <Text className="font-hanken-semibold text-headline-sm text-primary">
          Revisiones recientes
        </Text>
        <Pressable
          onPress={() => tabNavigation.navigate('History')}
          accessibilityRole="button"
          accessibilityLabel="Ver todo"
          className="min-h-touch-target justify-end pl-4"
        >
          <Text className="font-jetbrains text-label-md text-surface-tint">Ver todo</Text>
        </Pressable>
      </View>

      {recentScans.length === 0 ? (
        <View className="bg-surface-container-lowest rounded-xl p-6 items-center border border-surface-variant">
          <Text className="font-inter text-body-md text-on-surface-variant">
            Todavía no ha revisado ninguna hoja.
          </Text>
        </View>
      ) : (
        <View className="flex flex-col w-full" style={{ gap: 16 }}>
          {recentScans.map((scan) => (
            <ScanCard
              key={scan.id}
              scan={scan}
              onPress={() => navigation.navigate('ScanDetail', { scanId: scan.id })}
            />
          ))}
        </View>
      )}

      {/* Field Map */}
      <View className="mt-6 mb-2">
        <Text className="font-hanken-semibold text-headline-sm text-primary mb-3">
          Dónde tomó sus fotos
        </Text>
        <FieldCoverageMap
          scans={geoScans}
          onSelectScan={(scanId) => navigation.navigate('ScanDetail', { scanId })}
          height={240}
        />
      </View>

      <AgroclimaticModal
        visible={selectedMetric !== null}
        onClose={() => setSelectedMetric(null)}
        selectedMetric={selectedMetric ?? 'temperature'}
        weather={weather}
      />
    </ScrollView>
  );
}

const WEATHER_CARDS: Record<
  AgroclimaticMetric,
  { title: string; testID: string; icon: 'thermometer' | 'water-outline' | 'grass' | 'weather-windy' }
> = {
  temperature: { title: 'Calor', testID: 'weather-card-temperatura', icon: 'thermometer' },
  humidity: { title: 'Humedad', testID: 'weather-card-humedad', icon: 'water-outline' },
  soil: { title: 'Agua en la tierra', testID: 'weather-card-tierra', icon: 'grass' },
  wind: { title: 'Viento', testID: 'weather-card-viento', icon: 'weather-windy' },
};

const RISK_STYLES = {
  favorable: { label: 'Bien', icon: 'check-circle', color: '#1f5c40' },
  warning: { label: 'Atención', icon: 'alert-circle', color: '#6b4514' },
  alert: { label: 'Cuidado', icon: 'alert', color: '#93000a' },
} as const;

/**
 * Weather tile that says in words whether the reading is a risk. Without a real
 * reading it shows "Sin dato" and no risk.
 *
 * @param {{metric: AgroclimaticMetric, weather: WeatherData, onPress: Function}} props Reading to show.
 * @returns {JSX.Element} The tile.
 */
function WeatherCard({
  metric,
  weather,
  onPress,
}: {
  metric: AgroclimaticMetric;
  weather: WeatherData;
  onPress: (metric: AgroclimaticMetric) => void;
}) {
  const card = WEATHER_CARDS[metric];
  const guidance = getAgroclimaticGuidance(metric, weather);
  const hasData =
    weather.source !== 'offline_default' && guidance.currentValueDisplay !== 'Sin dato';
  const value = hasData ? guidance.currentValueDisplay : 'Sin dato';
  const risk = hasData ? RISK_STYLES[guidance.riskStatus] : null;

  return (
    <Pressable
      onPress={() => onPress(metric)}
      accessibilityRole="button"
      accessibilityLabel={`${card.title}: ${value}${risk ? `, ${risk.label}` : ''}`}
      testID={card.testID}
      className="flex-1 bg-surface-container-lowest rounded-xl border border-surface-variant p-3 items-center shadow-sm"
    >
      <Icon name={card.icon} size={28} color="#1f5c40" />
      <Text className="font-inter text-label-md text-on-surface-variant mt-1 text-center">
        {card.title}
      </Text>
      <Text className="font-hanken-semibold text-headline-sm text-on-surface">{value}</Text>
      {risk ? (
        <View className="flex-row items-center gap-1 mt-1">
          <Icon name={risk.icon} size={18} color={risk.color} />
          <Text className="font-hanken-semibold text-body-md" style={{ color: risk.color }}>
            {risk.label}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function ScanCard({ scan, onPress }: { scan: ScanSummary; onPress?: () => void }) {
  const info = DIAGNOSIS_MAP[scan.label];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver revisión de ${info.label}`}
      className="bg-surface-container-lowest rounded-xl border border-surface-variant overflow-hidden shadow-sm active:opacity-90"
      style={{ width: '100%' }}
    >
      <View className="h-28">
        <ScanThumbnail uri={scan.imageUri} size={40} />
      </View>
      <View className="p-3 gap-1">
        <Text className="font-hanken-semibold text-body-lg text-on-surface">{info.label}</Text>
        <StatusBadge status={info.status} />
        <Text className="font-inter text-body-md text-on-surface-variant">
          {getTimeAgo(scan.createdAt)}
        </Text>
      </View>
    </Pressable>
  );
}

function getTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return 'Hace unos minutos';
  if (hours < 24) return hours === 1 ? 'Hace 1 hora' : `Hace ${hours} horas`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Ayer';
  if (days < 7) return `Hace ${days} días`;
  return new Date(timestamp).toLocaleDateString('es-SV', { day: 'numeric', month: 'short' });
}

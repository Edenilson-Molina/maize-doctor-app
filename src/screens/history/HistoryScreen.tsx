import { useEffect, useState, useMemo } from 'react';
import { View, Text, FlatList, Image, Pressable, SectionList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { database, hasNativeModule } from '@/data/database';
import { Q } from '@nozbe/watermelondb';
import { DIAGNOSIS_MAP, DIAGNOSIS_CLASSES, type DiagnosisClass } from '@/content/diagnosis';
import { Icon } from '@/components/Icon';
import { ScanThumbnail } from '@/components/ScanThumbnail';
import { StatusBadge } from '@/components/StatusBadge';
import { CLASS_PHOTOS } from '@/content/classPhotos';
import { getMockScans } from '@/data/mockData';
import type { AppTabParamList, HistoryStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<HistoryStackParamList, 'HistoryList'>;

interface ScanRow {
  id: string;
  label: DiagnosisClass;
  confidence: number;
  lat: number | null;
  lon: number | null;
  createdAt: number;
  imageUri: string | null;
}

interface ScanSection {
  title: string;
  data: ScanRow[];
}

function groupByDate(scans: ScanRow[]): ScanSection[] {
  const now = Date.now();
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

  const recent: ScanRow[] = [];
  const lastWeek: ScanRow[] = [];
  const older: ScanRow[] = [];

  for (const scan of scans) {
    if (scan.createdAt >= todayStart) {
      recent.push(scan);
    } else if (scan.createdAt >= weekAgo) {
      lastWeek.push(scan);
    } else {
      older.push(scan);
    }
  }

  const sections: ScanSection[] = [];
  if (recent.length > 0) sections.push({ title: 'Hoy', data: recent });
  if (lastWeek.length > 0) sections.push({ title: 'Esta semana', data: lastWeek });
  if (older.length > 0) sections.push({ title: 'Antes', data: older });
  return sections;
}

export function HistoryScreen({ navigation }: Props) {
  const [scans, setScans] = useState<ScanRow[]>([]);
  const [activeFilter, setActiveFilter] = useState<DiagnosisClass | null>(null);
  const tabNavigation = useNavigation<BottomTabNavigationProp<AppTabParamList>>();

  useEffect(() => {
    if (!hasNativeModule) {
      setScans(
        getMockScans().map((s) => ({
          id: s.id,
          label: s.label,
          confidence: s.confidence,
          lat: s.lat,
          lon: s.lon,
          createdAt: s.createdAt,
          imageUri: null,
        })),
      );
      return;
    }

    const col = database!.collections.get('scans');
    const sub = col
      .query(Q.sortBy('created_at', Q.desc))
      .observe()
      .subscribe((results: any[]) => {
        setScans(
          results
            .filter((s) => s.label !== null)
            .map((s) => ({
              id: s.id,
              label: s.label as DiagnosisClass,
              confidence: s.confidence ?? 0,
              lat: s.lat,
              lon: s.lon,
              createdAt: (s._raw as any).created_at as number,
              imageUri: s.imageUri?.startsWith('dev://') ? null : s.imageUri,
            })),
        );
      });
    return () => sub.unsubscribe();
  }, []);

  const filtered = useMemo(
    () => (activeFilter ? scans.filter((s) => s.label === activeFilter) : scans),
    [scans, activeFilter],
  );

  const sections = useMemo(() => groupByDate(filtered), [filtered]);

  return (
    <View className="flex-1 bg-background">
      <View className="pt-3">
        <FlatList
          horizontal
          data={[null, ...DIAGNOSIS_CLASSES]}
          keyExtractor={(item) => item ?? 'all'}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8 }}
          renderItem={({ item }) => (
            <FilterChip
              label={item}
              isActive={activeFilter === item}
              onPress={() => setActiveFilter(item)}
            />
          )}
        />
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16, paddingTop: 8 }}
        renderSectionHeader={({ section: { title } }) => (
          <Text className="font-hanken-semibold text-headline-sm text-on-background mb-3 mt-4">
            {title}
          </Text>
        )}
        ListEmptyComponent={
          <View className="items-center py-16 gap-4">
            <Icon name="leaf" size={56} color="#3f6653" />
            <Text className="font-body text-body-lg text-on-surface text-center">
              {scans.length === 0
                ? 'Todavía no ha revisado ninguna hoja.'
                : 'No hay revisiones de este tipo.'}
            </Text>
            {scans.length === 0 ? (
              <Pressable
                onPress={() => tabNavigation.navigate('Scan')}
                accessibilityRole="button"
                accessibilityLabel="Revisar una hoja"
                className="bg-primary rounded-full min-h-touch-target px-8 py-3 flex-row items-center gap-2"
              >
                <Icon name="camera" size={22} color="#ffffff" />
                <Text className="font-hanken-semibold text-body-lg text-on-primary">
                  Revisar una hoja
                </Text>
              </Pressable>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('ScanDetail', { scanId: item.id })}
            accessibilityRole="button"
          >
            <HistoryScanCard scan={item} />
          </Pressable>
        )}
      />
    </View>
  );
}

function FilterChip({
  label,
  isActive,
  onPress,
}: {
  label: DiagnosisClass | null;
  isActive: boolean;
  onPress: () => void;
}) {
  const title = label ? DIAGNOSIS_MAP[label].label : 'Todas';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label ? `Ver solo ${title}` : 'Ver todas'}
      accessibilityState={{ selected: isActive }}
      className="mr-3 flex-row items-center gap-2 rounded-full pl-1.5 pr-4 min-h-touch-target border-2"
      style={{
        backgroundColor: isActive ? '#012d1d' : '#ffffff',
        borderColor: isActive ? '#012d1d' : '#c1c8c2',
      }}
    >
      {label ? (
        <Image source={CLASS_PHOTOS[label]} style={{ width: 36, height: 36, borderRadius: 18 }} />
      ) : (
        <View className="w-9 h-9 items-center justify-center">
          <Icon name="view-grid" size={22} color={isActive ? '#ffffff' : '#012d1d'} />
        </View>
      )}
      <Text
        className="font-body text-body-md"
        style={{ color: isActive ? '#ffffff' : '#191c1d' }}
      >
        {title}
      </Text>
    </Pressable>
  );
}

function HistoryScanCard({ scan }: { scan: ScanRow }) {
  const info = DIAGNOSIS_MAP[scan.label];
  const date = new Date(scan.createdAt).toLocaleDateString('es-SV', {
    day: 'numeric',
    month: 'long',
  });

  return (
    <View
      className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden flex-row mb-3"
      style={{ minHeight: 120 }}
    >
      <View className="w-[100px]">
        <View
          testID="history-thumbnail"
          style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
        >
          <ScanThumbnail uri={scan.imageUri} size={36} />
        </View>
      </View>
      <View className="flex-1 p-3 gap-2">
        <Text className="font-hanken-semibold text-body-lg text-on-surface">{info.label}</Text>
        <StatusBadge status={info.status} />
        <Text className="font-body text-body-md text-on-surface-variant">{date}</Text>
      </View>
    </View>
  );
}

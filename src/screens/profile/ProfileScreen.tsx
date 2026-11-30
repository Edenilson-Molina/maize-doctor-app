import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import * as Application from 'expo-application';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAuth } from '@/auth/AuthContext';
import { AppDialog, type DialogTone } from '@/components/AppDialog';
import { Icon } from '@/components/Icon';
import { getImpactStats } from '@/data/queries/impactQueries';
import { getPendingSyncCount } from '@/data/queries/pendingSyncQueries';
import { trySyncNow } from '@/api/syncQueue';
import { hasCredentialMismatch } from '@/api/remoteAuthStatus';
import { describeSyncOutcome, toneForOutcome } from '@/api/syncMessages';
import { computeRankProgress, type RankProgress } from '@/lib/rank';
import type { AppTabParamList } from '@/navigation/types';

const INITIAL_RANK_PROGRESS: RankProgress = computeRankProgress(0);

export function ProfileScreen() {
  const { user, logout, isGuest } = useAuth();
  const navigation = useNavigation<BottomTabNavigationProp<AppTabParamList>>();
  const userName = user?.name ?? 'Agricultor';
  const [totalScans, setTotalScans] = useState(0);
  const [rank, setRank] = useState<RankProgress>(INITIAL_RANK_PROGRESS);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [dialog, setDialog] = useState<{ title: string; body: string; tone: DialogTone } | null>(
    null
  );
  const [credentialMismatch, setCredentialMismatch] = useState(false);

  useEffect(() => {
    getImpactStats().then((stats) => {
      setTotalScans(stats.totalScans);
      setRank(computeRankProgress(stats.totalActivity));
    });
    getPendingSyncCount().then(setPendingCount);
    hasCredentialMismatch().then(setCredentialMismatch);
  }, []);

  async function handleSyncNow() {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const outcome = await trySyncNow();
      const message = describeSyncOutcome(outcome);
      setDialog({ title: message.title, body: message.body, tone: toneForOutcome(outcome) });
    } catch {
      setDialog({
        title: 'No se pudo enviar',
        body: 'Todo sigue guardado en este teléfono.',
        tone: 'warning',
      });
    } finally {
      setPendingCount(await getPendingSyncCount());
      setIsSyncing(false);
    }
  }

  const versionLabel = ['DoctorMaíz', Application.nativeApplicationVersion]
    .filter(Boolean)
    .join(' ');

  const nextRankCopy = rank.nextRank
    ? `${rank.remainingToNextRank === 1 ? 'Falta 1 foto' : `Faltan ${rank.remainingToNextRank} fotos`} para el nivel '${rank.nextRank}'.`
    : 'Llegó al nivel más alto. ¡Gracias por su ayuda!';

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-container-padding pt-6 pb-16"
    >
      {/* Avatar + Name */}
      <View className="items-center mb-6">
        <View className="relative">
          <View
            className="w-24 h-24 rounded-full border-4 items-center justify-center overflow-hidden shadow-lg"
            style={{ borderColor: '#a5d0b9', backgroundColor: '#edeeef' }}
          >
            <Icon name="account" size={56} color="#414844" />
          </View>
          <View
            className="absolute bottom-0 right-0 rounded-full p-1 border-2 border-surface items-center justify-center"
            style={{ backgroundColor: '#012d1d' }}
          >
            <Icon name="check-decagram" size={14} color="#ffffff" />
          </View>
        </View>
        <Text className="font-hanken-bold text-[28px] leading-9 text-on-surface mt-4 tracking-tight">
          {userName}
        </Text>
      </View>

      {/* Impacto Colectivo */}
      <View className="mb-6">
        <View className="flex-row items-center mb-4">
          <Icon name="account-group" size={22} color="#012d1d" />
          <Text className="font-hanken-semibold text-headline-sm text-primary ml-2">
            Su ayuda
          </Text>
        </View>

        <View className="flex-row mb-4">
          {/* Metric 1 */}
          <View
            className="flex-1 bg-surface-container-low rounded-xl border border-outline-variant p-4 shadow-sm justify-between"
            style={{ minHeight: 120 }}
          >
            <Icon name="camera" size={24} color="#012d1d" />
            <View>
              <Text className="font-body text-label-md text-on-surface-variant">
                Fotos analizadas
              </Text>
              <Text className="font-hanken-semibold text-xl text-primary">
                {totalScans}
              </Text>
            </View>
          </View>
          <View className="w-gutter" />
          {/* Metric 2 */}
          <View
            className="flex-1 bg-surface-container-low rounded-xl border border-outline-variant p-4 shadow-sm justify-between"
            style={{ minHeight: 120 }}
          >
            <Icon name="medal" size={24} color="#7d562d" />
            <View>
              <Text className="font-body text-label-md text-on-surface-variant">
                Su nivel
              </Text>
              <Text className="font-hanken-semibold text-xl text-secondary">
                {rank.currentRank}
              </Text>
            </View>
          </View>
        </View>

        {/* Progress Card */}
        <View className="rounded-xl p-5 overflow-hidden" style={{ backgroundColor: '#012d1d' }}>
          <View className="flex-row justify-between items-end mb-2">
            <Text className="font-hanken-semibold text-headline-sm" style={{ color: '#ffffff' }}>
              Siguiente nivel
            </Text>
            <Text className="font-body text-label-md" style={{ color: '#a5d0b9' }}>
              {rank.progressPercent}%
            </Text>
          </View>
          <View
            className="w-full h-3 rounded-full overflow-hidden"
            style={{ backgroundColor: '#1b4332' }}
          >
            <View
              className="h-full rounded-full"
              style={{ width: `${rank.progressPercent}%`, backgroundColor: '#c1ecd4' }}
            />
          </View>
          <Text className="mt-3 font-body text-body-md" style={{ color: '#c1ecd4' }}>
            {nextRankCopy}
          </Text>
        </View>
      </View>

      {credentialMismatch ? (
        <View className="mb-6">
          <View
            className="rounded-2xl border p-4"
            style={{ backgroundColor: '#fdf3e7', borderColor: '#e0c9a6' }}
          >
            <View className="flex-row items-center mb-1">
              <Icon name="alert-outline" size={22} color="#7d562d" />
              <Text className="font-hanken-semibold text-body-lg ml-3" style={{ color: '#7d562d' }}>
                Revise su sesión
              </Text>
            </View>
            <Text className="font-body text-body-md text-on-surface-variant">
              Su contraseña de este teléfono no coincide con la del servidor. Cierre sesión y vuelva
              a entrar para seguir enviando.
            </Text>
          </View>
        </View>
      ) : null}

      {pendingCount > 0 ? (
        <View className="mb-6">
          <View className="bg-surface-container-low rounded-2xl border border-outline-variant p-4">
            <View className="flex-row items-center">
              <Icon name="cloud-upload-outline" size={22} color="#7d562d" />
              <Text className="font-body text-body-md text-on-surface ml-3 flex-1">
                {pendingCount === 1 ? '1 envío pendiente' : `${pendingCount} envíos pendientes`}
              </Text>
            </View>
            <Pressable
              className="mt-3 rounded-xl items-center justify-center"
              style={{ minHeight: 48, backgroundColor: '#012d1d', opacity: isSyncing ? 0.7 : 1 }}
              onPress={handleSyncNow}
              disabled={isSyncing}
              accessibilityRole="button"
              accessibilityLabel="Enviar ahora"
              accessibilityState={{ disabled: isSyncing }}
            >
              <Text className="font-body text-body-md" style={{ color: '#ffffff' }}>
                {isSyncing ? 'Enviando...' : 'Enviar ahora'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Configuración */}
      <View className="mb-6">
        <Text className="font-hanken-semibold text-headline-sm text-on-surface mb-2 px-1">
          Su cuenta
        </Text>
        <View className="bg-surface-container-low rounded-2xl border border-outline-variant overflow-hidden">
          {isGuest ? (
            <Pressable
              className="flex-row items-center px-4"
              style={{ minHeight: 48 }}
              onPress={() => navigation.navigate('Auth')}
              accessibilityRole="button"
              accessibilityLabel="Iniciar Sesión"
            >
              <View className="flex-row items-center">
                <Icon name="login" size={22} color="#012d1d" />
                <Text
                  className="font-body text-lg ml-4"
                  style={{ color: '#012d1d', fontWeight: '600' }}
                >
                  Iniciar Sesión
                </Text>
              </View>
            </Pressable>
          ) : (
            <Pressable
              className="flex-row items-center px-4"
              style={{ minHeight: 48 }}
              onPress={logout}
              accessibilityRole="button"
              accessibilityLabel="Cerrar Sesión"
            >
              <View className="flex-row items-center">
                <Icon name="logout" size={22} color="#ba1a1a" />
                <Text
                  className="font-body text-lg ml-4"
                  style={{ color: '#ba1a1a', fontWeight: '600' }}
                >
                  Cerrar Sesión
                </Text>
              </View>
            </Pressable>
          )}
        </View>
        {isGuest ? (
          <Text className="font-body text-body-md text-on-surface-variant px-1 mt-2">
            No necesita cuenta para revisar sus hojas. La cuenta solo sirve para enviar sus fotos y
            avisos cuando haya internet.
          </Text>
        ) : null}
      </View>

      <Pressable
        className="flex-row items-center justify-center mb-4 min-h-touch-target"
        onPress={() => navigation.navigate('Licenses')}
        accessibilityRole="button"
        accessibilityLabel="Licencias y créditos"
      >
        <Icon name="file-document-outline" size={20} color="#012d1d" />
        <Text className="font-body text-body-md text-primary ml-2">Licencias y créditos</Text>
      </Pressable>

      {/* Version Info */}
      <View className="items-center pb-6">
        <Text className="font-body text-label-md text-on-surface-variant">{versionLabel}</Text>
      </View>
      <AppDialog
        visible={dialog !== null}
        title={dialog?.title ?? ''}
        body={dialog?.body ?? ''}
        tone={dialog?.tone ?? 'info'}
        onDismiss={() => setDialog(null)}
      />
    </ScrollView>
  );
}


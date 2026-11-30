import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';
import { AppDialog, type DialogTone } from '@/components/AppDialog';
import { ClassPhotoCard } from '@/components/ClassPhotoCard';
import { ClassPicker } from '@/components/ClassPicker';
import { DiagnosisSummary } from '@/components/DiagnosisSummary';
import { Icon } from '@/components/Icon';
import { ScanFacts } from '@/components/ScanFacts';
import { SeverityGuide } from '@/components/SeverityGuide';
import { certaintyOf } from '@/content/certainty';
import { getScanById } from '@/data/queries/scanQueries';
import { getMockScans } from '@/data/mockData';
import { createCorrection, observeCorrectionsForScan } from '@/data/queries/correctionQueries';
import { trySyncNow } from '@/api/syncQueue';
import { describeSyncOutcome, toneForOutcome } from '@/api/syncMessages';
import type { Scan } from '@/data/models/Scan';
import type { Correction } from '@/data/models/Correction';
import type { HistoryStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<HistoryStackParamList, 'ScanDetail'>;

export function ScanDetail({ route }: Props) {
  const { scanId } = route.params;
  const [scan, setScan] = useState<Scan | null>(null);
  const [corrections, setCorrections] = useState<Correction[]>([]);

  useEffect(() => {
    getScanById(scanId)
      .then(setScan)
      .catch(() => {
        const found = getMockScans().find((m) => m.id === scanId);
        if (found) {
          setScan({ ...found, createdAt: new Date(found.createdAt) } as unknown as Scan);
        }
      });
    const subscription = observeCorrectionsForScan(scanId).subscribe(setCorrections);
    return () => subscription.unsubscribe();
  }, [scanId]);

  if (!scan) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color="#1b4332" />
      </View>
    );
  }

  const label = scan.label ?? 'healthy';
  const latestCorrection = corrections[0] ?? null;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-container-padding pb-6"
    >
      <DiagnosisSummary
        imageUri={scan.imageUri}
        label={label}
        confidence={scan.confidence}
        distribution={scan.distribution}
      />
      <SeverityGuide label={label} isUnsure={scan.confidence !== null && certaintyOf(scan.confidence).key === 'low'} />
      {latestCorrection ? (
        <ReportState correction={latestCorrection} />
      ) : (
        <ReportForm scanId={scanId} />
      )}
      <ScanFacts
        label={label}
        createdAt={scan.createdAt}
        temperature={scan.temperature}
        humidity={scan.humidity}
        hasPlace={scan.lat !== null && scan.lon !== null}
      />
    </ScrollView>
  );
}

function ReportState({ correction }: { correction: Correction }) {
  const date = correction.createdAt.toLocaleDateString('es-SV', {
    day: 'numeric',
    month: 'long',
  });

  return (
    <View className="bg-surface-container rounded-xl p-4 border border-surface-dim mt-stack-md flex-row items-center gap-3">
      <Icon name="flag" size={24} color="#1f5c40" />
      <View className="flex-1">
        <Text className="font-hanken-semibold text-body-lg text-on-surface">Su aviso</Text>
        <Text className="font-body text-body-md text-on-surface-variant">{date}</Text>
      </View>
      <Text className="font-hanken-semibold text-body-md text-on-surface">
        {correction.status === 'pending' ? 'Guardado' : 'Revisado'}
      </Text>
    </View>
  );
}

function ReportForm({ scanId }: { scanId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [note, setNote] = useState('');
  const [observedLabel, setObservedLabel] = useState<DiagnosisClass | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [dialog, setDialog] = useState<{ title: string; body: string; tone: DialogTone } | null>(
    null,
  );

  async function handleSubmit() {
    if (!observedLabel || isSubmitting) return;
    setIsConfirming(false);
    setIsSubmitting(true);
    try {
      await createCorrection({ scanId, observedLabel, note: note.trim() || null });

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

  return (
    <View className="mt-stack-md">
      {!isOpen ? (
        <Pressable
          onPress={() => setIsOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="¿No es correcto?"
          className="rounded-full border-2 border-primary min-h-touch-target py-3 items-center justify-center flex-row gap-2"
        >
          <Icon name="flag-outline" size={22} color="#012d1d" />
          <Text className="font-hanken-semibold text-body-lg text-primary">¿No es correcto?</Text>
        </Pressable>
      ) : (
        <View className="bg-surface-container-lowest rounded-xl p-stack-sm border border-surface-variant gap-stack-sm">
          <Text className="font-hanken-semibold text-headline-sm text-on-surface">
            ¿Qué tiene la hoja?
          </Text>
          <ClassPicker selected={observedLabel} onSelect={setObservedLabel} />
          <TextInput
            className="bg-surface-container-lowest border border-outline rounded-lg p-3 font-body text-body-md text-on-surface"
            placeholder="Si quiere, cuéntenos más"
            placeholderTextColor="#414844"
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
          <Pressable
            onPress={() => setIsConfirming(true)}
            disabled={!observedLabel || isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Enviar aviso"
            accessibilityState={{ disabled: !observedLabel || isSubmitting }}
            className="bg-primary rounded-full min-h-touch-target py-3 items-center justify-center flex-row gap-2"
            style={{ opacity: !observedLabel || isSubmitting ? 0.5 : 1 }}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <>
                <Icon name="send" size={20} color="#ffffff" />
                <Text className="font-hanken-semibold text-body-lg text-on-primary">
                  {observedLabel ? 'Enviar aviso' : 'Falta elegir qué tiene la hoja'}
                </Text>
              </>
            )}
          </Pressable>
          <Text className="font-body text-body-md text-on-surface-variant text-center">
            Su aviso queda guardado y nos ayuda a mejorar la app.
          </Text>
        </View>
      )}
      {observedLabel ? (
        <AppDialog
          visible={isConfirming}
          title="¿Enviar su aviso?"
          body={`Usted eligió: ${DIAGNOSIS_MAP[observedLabel].label}.`}
          confirmLabel="Sí, enviar"
          onDismiss={handleSubmit}
          onCancel={() => setIsConfirming(false)}
        >
          <View className="flex-row mt-3">
            <ClassPhotoCard label={observedLabel} />
          </View>
        </AppDialog>
      ) : null}
      <AppDialog
        visible={dialog !== null}
        title={dialog?.title ?? ''}
        body={dialog?.body ?? ''}
        tone={dialog?.tone ?? 'info'}
        onDismiss={() => setDialog(null)}
      />
    </View>
  );
}

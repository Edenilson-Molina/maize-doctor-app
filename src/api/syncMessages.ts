import type { SyncOutcome } from './syncQueue';
import type { DialogTone } from '@/components/AppDialog';

interface SyncMessage {
  title: string;
  body: string;
}

/**
 * Turns a sync outcome into the message shown to the user after saving a record.
 *
 * Every outcome makes clear that the record is already stored on the device, so a
 * failed upload never reads as lost data.
 *
 * @param {SyncOutcome} outcome Result returned by `trySyncNow`.
 * @returns {SyncMessage} Title and body to display.
 */
export function describeSyncOutcome(outcome: SyncOutcome): SyncMessage {
  switch (outcome.status) {
    case 'synced':
      return {
        title: 'Guardado y enviado',
        body:
          outcome.synced === 1
            ? 'Su envío llegó.'
            : `Llegaron ${outcome.synced} envíos.`,
      };
    case 'partial':
      return {
        title: 'Guardado, falta enviar una parte',
        body: `Se enviaron ${outcome.synced} y faltan ${outcome.failed}. Se volverá a intentar cuando recupere la conexión, o desde Perfil.`,
      };
    case 'offline':
      return {
        title: 'Guardado sin internet',
        body: 'Quedó en este teléfono y se enviará cuando vuelva a tener internet.',
      };
    case 'unauthenticated':
      return {
        title: 'Guardado en el dispositivo',
        body: 'Inicie sesión en Perfil para enviarlo.',
      };
    case 'no-backend':
      return {
        title: 'Guardado en el dispositivo',
        body: 'Solo se guarda en este teléfono.',
      };
    case 'nothing-pending':
      return {
        title: 'Guardado',
        body: 'Quedó guardado en este teléfono.',
      };
  }
}

/**
 * Maps a sync outcome to the dialog tone that matches it.
 *
 * @param {SyncOutcome} outcome Result returned by `trySyncNow`.
 * @returns {DialogTone} Tone driving the dialog's icon and colour.
 */
export function toneForOutcome(outcome: SyncOutcome): DialogTone {
  if (outcome.status === 'synced') return 'success';
  if (outcome.status === 'partial' || outcome.status === 'unauthenticated') return 'warning';
  return 'info';
}

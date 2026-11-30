import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { ScanDetail } from './ScanDetail';

const mockGetScanById = jest.fn();
const mockCreateCorrection = jest.fn().mockResolvedValue(undefined);
let correctionsSubscriber: ((corrections: unknown[]) => void) | null = null;

const mockTrySyncNow = jest.fn();
const mockAlert = jest.fn();

jest.mock('@/api/syncQueue', () => ({
  trySyncNow: () => mockTrySyncNow(),
}));

jest.mock('@/data/queries/scanQueries', () => ({
  getScanById: (id: string) => mockGetScanById(id),
}));

jest.mock('@/data/queries/correctionQueries', () => ({
  createCorrection: (data: unknown) => mockCreateCorrection(data),
  observeCorrectionsForScan: () => ({
    subscribe: (callback: (corrections: unknown[]) => void) => {
      correctionsSubscriber = callback;
      callback([]);
      return { unsubscribe: jest.fn() };
    },
  }),
}));

const fakeScan = {
  id: 'scan-1',
  imageUri: 'file:///document/scans/scan_1.jpg',
  label: 'common_rust',
  confidence: 0.82,
  distribution: null,
  lat: null,
  lon: null,
  temperature: null,
  humidity: null,
  createdAt: new Date('2026-08-10T08:30:00'),
};

function renderScanDetail() {
  const navigation = { goBack: jest.fn() };
  const route = { key: 'ScanDetail', name: 'ScanDetail' as const, params: { scanId: 'scan-1' } };
  return render(<ScanDetail route={route} navigation={navigation as never} />);
}

function resetMocks() {
  jest.clearAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation((...args) => mockAlert(...args));
  mockTrySyncNow.mockResolvedValue({ status: 'synced', synced: 1, failed: 0 });
  correctionsSubscriber = null;
  mockGetScanById.mockResolvedValue(fakeScan);
}

describe('ScanDetail', () => {
  beforeEach(resetMocks);

  it('shows the same diagnosis summary and guide as the result', async () => {
    const { findByText } = await renderScanDetail();

    expect(await findByText('Roya')).toBeTruthy();
    expect(await findByText('Más o menos seguro')).toBeTruthy();
    expect(await findByText('Compare con su hoja')).toBeTruthy();
    expect(await findByText('¿Qué hacer?')).toBeTruthy();
  });

  it('keeps the report form closed until asked', async () => {
    const { findByLabelText, findByText, queryByText } = await renderScanDetail();
    const open = await findByLabelText('¿No es correcto?');
    expect(queryByText('¿Qué tiene la hoja?')).toBeNull();

    await fireEvent.press(open);

    expect(await findByText('¿Qué tiene la hoja?')).toBeTruthy();
    expect(await findByText('Su aviso queda guardado y nos ayuda a mejorar la app.')).toBeTruthy();
    expect(queryByText(/agrónomo/i)).toBeNull();
  });

  it('submits the class picked by its photo with the note', async () => {
    const { findByLabelText, getByPlaceholderText, getByLabelText } = await renderScanDetail();
    await fireEvent.press(await findByLabelText('¿No es correcto?'));

    await fireEvent.press(getByLabelText('Tizón'));
    await fireEvent.changeText(getByPlaceholderText('Si quiere, cuéntenos más'), 'Veo insectos');
    await fireEvent.press(getByLabelText('Enviar aviso'));
    await fireEvent.press(getByLabelText('Sí, enviar'));

    await waitFor(() =>
      expect(mockCreateCorrection).toHaveBeenCalledWith({
        scanId: 'scan-1',
        observedLabel: 'northern_corn_leaf_blight',
        note: 'Veo insectos',
      }),
    );
  });

  it('asks for confirmation before sending', async () => {
    const { findByLabelText, findByText, getByLabelText } = await renderScanDetail();
    await fireEvent.press(await findByLabelText('¿No es correcto?'));
    await fireEvent.press(getByLabelText('Tizón'));

    await fireEvent.press(getByLabelText('Enviar aviso'));

    expect(await findByText('¿Enviar su aviso?')).toBeTruthy();
    expect(await findByText('Usted eligió: Tizón.')).toBeTruthy();
    expect(getByLabelText('Foto de ejemplo: Tizón')).toBeTruthy();
    expect(mockCreateCorrection).not.toHaveBeenCalled();
  });

  it('sends nothing and keeps the choice when the farmer goes back', async () => {
    const { findByLabelText, getByLabelText, queryByText } = await renderScanDetail();
    await fireEvent.press(await findByLabelText('¿No es correcto?'));
    await fireEvent.press(getByLabelText('Tizón'));
    await fireEvent.press(getByLabelText('Enviar aviso'));

    await fireEvent.press(getByLabelText('No, volver'));

    expect(queryByText('¿Enviar su aviso?')).toBeNull();
    expect(mockCreateCorrection).not.toHaveBeenCalled();
    expect(getByLabelText('Tizón').props.accessibilityState.selected).toBe(true);
  });

  it.each([
    ['pending', 'Guardado'],
    ['reviewed', 'Revisado'],
  ])('shows only the date and state of a %s report', async (status, wording) => {
    const { findByLabelText, findByText, queryByText, queryByLabelText } = await renderScanDetail();
    await findByLabelText('¿No es correcto?');

    await act(() => {
      correctionsSubscriber?.([
        { id: 'correction-1', status, createdAt: new Date('2026-08-10T08:35:00') },
      ]);
    });

    expect(await findByText('Su aviso')).toBeTruthy();
    expect(await findByText(wording)).toBeTruthy();
    expect(queryByText(/experto/i)).toBeNull();
    expect(queryByLabelText('¿No es correcto?')).toBeNull();
  });
});

describe('ScanDetail sync feedback', () => {
  beforeEach(resetMocks);

  async function sendReport() {
    const utils = await renderScanDetail();
    await fireEvent.press(await utils.findByLabelText('¿No es correcto?'));
    await fireEvent.press(utils.getByLabelText('Roya'));
    await fireEvent.press(utils.getByLabelText('Enviar aviso'));
    await fireEvent.press(utils.getByLabelText('Sí, enviar'));
    return utils;
  }

  it('triggers a sync attempt after saving the correction', async () => {
    await sendReport();

    await waitFor(() => expect(mockCreateCorrection).toHaveBeenCalled());
    await waitFor(() => expect(mockTrySyncNow).toHaveBeenCalledTimes(1));
  });

  it('tells the user to sign in when there is no session', async () => {
    mockTrySyncNow.mockResolvedValue({ status: 'unauthenticated', synced: 0, failed: 0 });

    const { findByText } = await sendReport();

    expect(await findByText('Guardado en el dispositivo')).toBeTruthy();
    expect(await findByText(/Inicie sesión en Perfil/)).toBeTruthy();
  });
});

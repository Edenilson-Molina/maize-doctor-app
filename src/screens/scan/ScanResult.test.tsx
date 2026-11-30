import { render, fireEvent } from '@testing-library/react-native';
import { ScanResult } from './ScanResult';
import { DIAGNOSIS_CLASSES, DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';
import type { ScanStackParamList } from '@/navigation/types';

type ScanResultParams = ScanStackParamList['ScanResult'];

function buildParams(label: DiagnosisClass, confidence = 0.95): ScanResultParams {
  const remaining = (1 - confidence) / (DIAGNOSIS_CLASSES.length - 1);
  const distribution = Object.fromEntries(
    DIAGNOSIS_CLASSES.map((c) => [c, c === label ? confidence : remaining]),
  ) as Record<DiagnosisClass, number>;

  return {
    imageUri: 'file:///document/scans/scan_test.jpg',
    label,
    confidence,
    distribution,
    isUnrecognized: false,
    temperature: 24,
    humidity: 65,
    createdAt: Date.now(),
  };
}

async function renderResult(params: ScanResultParams) {
  const navigation = { goBack: jest.fn() } as unknown as never;
  const route = { key: 'ScanResult', name: 'ScanResult' as const, params };
  return render(<ScanResult route={route} navigation={navigation} />);
}

describe('ScanResult', () => {
  it.each(DIAGNOSIS_CLASSES)('shows the name, looks and action guide for "%s"', async (label) => {
    const info = DIAGNOSIS_MAP[label];
    const { findByText, queryByText } = await renderResult(buildParams(label));

    expect(await findByText(info.label)).toBeTruthy();
    expect(await findByText(info.looks)).toBeTruthy();
    expect(await findByText('¿Qué hacer?')).toBeTruthy();
    expect(queryByText(/^\d+\s?%/)).toBeNull();
  });

  it('words how sure the app is and compares with an example photo', async () => {
    const { findByText, queryByText } = await renderResult(buildParams('common_rust'));

    expect(await findByText('Muy seguro')).toBeTruthy();
    expect(await findByText('Compare con su hoja')).toBeTruthy();
    expect(await findByText('Su hoja')).toBeTruthy();
    expect(await findByText('Ejemplo')).toBeTruthy();
    expect(queryByText(/La app no está segura/)).toBeNull();
  });

  it('warns first and offers two options when it is not sure', async () => {
    const params = buildParams('healthy', 0.4);
    params.distribution = { ...params.distribution, common_rust: 0.35 };

    const { findByText } = await renderResult(params);

    expect(
      await findByText('La app no está segura. Tome otra foto con más luz y más cerca.'),
    ).toBeTruthy();
    expect(await findByText('Puede ser una de estas dos')).toBeTruthy();
    expect(await findByText('Roya')).toBeTruthy();
  });

  it('keeps weather, place and scientific name behind Más información', async () => {
    const params = { ...buildParams('common_rust'), lat: 13.7, lon: -89.2 };
    const { findByText, getAllByLabelText, queryByText } = await renderResult(params);

    expect(queryByText('Lugar guardado')).toBeNull();
    await fireEvent.press(getAllByLabelText('Más información').at(-1)!);

    expect(await findByText('Lugar guardado')).toBeTruthy();
    expect(await findByText('Temperatura: 24 °C')).toBeTruthy();
    expect(await findByText('Nombre científico: Puccinia sorghi')).toBeTruthy();
    expect(queryByText(/13\.7/)).toBeNull();
  });

  it('says Sin dato for missing readings', async () => {
    const params = { ...buildParams('healthy'), temperature: null, humidity: null };
    const { findByText, getAllByLabelText } = await renderResult(params);

    await fireEvent.press(getAllByLabelText('Más información').at(-1)!);

    expect(await findByText('Temperatura: Sin dato')).toBeTruthy();
    expect(await findByText('Humedad: Sin dato')).toBeTruthy();
  });

  it('shows no disease or actions when the image was not recognized', async () => {
    const params = { ...buildParams('common_rust'), isUnrecognized: true };
    const { getByText, queryByText } = await renderResult(params);

    expect(getByText('No se ve bien')).toBeTruthy();
    expect(getByText('Así sí')).toBeTruthy();
    expect(getByText('Así no')).toBeTruthy();
    expect(queryByText('Roya')).toBeNull();
    expect(queryByText('¿Qué hacer?')).toBeNull();
  });
});

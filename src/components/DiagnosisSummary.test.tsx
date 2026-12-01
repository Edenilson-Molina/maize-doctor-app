import { render } from '@testing-library/react-native';
import { DiagnosisSummary } from './DiagnosisSummary';

function renderSummary(confidence: number | null) {
  return render(
    <DiagnosisSummary
      imageUri="file:///photo.jpg"
      label="common_rust"
      confidence={confidence}
      distribution={null}
    />,
  );
}

describe('DiagnosisSummary certainty', () => {
  it.each([
    [0.95, 'Muy segura', 3],
    [0.8, 'Algo segura', 2],
    [0.5, 'Poco segura', 1],
  ])('asks how sure the app is and fills the meter for %f', async (confidence, label, level) => {
    const { getByText, getByLabelText } = await renderSummary(confidence);

    expect(getByText('¿Qué tan segura está la app?')).toBeTruthy();
    expect(getByText(label)).toBeTruthy();
    expect(getByLabelText(`Nivel ${level} de 3`)).toBeTruthy();
  });

  it('shows no meter when the confidence is unknown', async () => {
    const { queryByText } = await renderSummary(null);

    expect(queryByText('¿Qué tan segura está la app?')).toBeNull();
  });
});

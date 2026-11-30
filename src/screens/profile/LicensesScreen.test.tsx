import { render, fireEvent } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { DATA_SOURCES, MODEL_LICENSE_URL, OWNERSHIP_NOTICE } from '@/content/licenses';
import licenses from '@/content/thirdPartyLicenses.json';
import { LicensesScreen } from './LicensesScreen';

describe('LicensesScreen', () => {
  it('states who owns the code and how the model is licensed', async () => {
    const { findByText } = await render(<LicensesScreen />);

    expect(await findByText(OWNERSHIP_NOTICE)).toBeTruthy();
    expect(await findByText(/CC BY-NC-SA 4\.0\)/)).toBeTruthy();
  });

  it('credits every data source the model was trained with', async () => {
    const { findByText } = await render(<LicensesScreen />);

    expect(DATA_SOURCES).toHaveLength(11);
    for (const source of DATA_SOURCES) {
      expect(await findByText(source.name)).toBeTruthy();
    }
  });

  it('opens the model license', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const { findByLabelText } = await render(<LicensesScreen />);

    await fireEvent.press(await findByLabelText('Ver licencia del modelo'));

    expect(openURL).toHaveBeenCalledWith(MODEL_LICENSE_URL);
  });

  it('ships a license text for the font packages and reveals it on demand', async () => {
    const font = licenses.packages.find((p) => p.name === '@expo-google-fonts/atkinson-hyperlegible');
    expect(licenses.texts[font?.text ?? -1]).toContain('SIL Open Font License');

    const { findByLabelText, findByText, queryByText } = await render(<LicensesScreen />);
    const first = licenses.packages[0];
    const body = licenses.texts[first.text ?? -1];

    expect(queryByText(body)).toBeNull();
    await fireEvent.press(await findByLabelText(`${first.name} ${first.version}`));
    expect(await findByText(body)).toBeTruthy();
  });
});

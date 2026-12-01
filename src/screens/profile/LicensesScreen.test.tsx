import { render, fireEvent } from '@testing-library/react-native';
import { BackHandler, Linking } from 'react-native';
import { DATA_SOURCES, MODEL_LICENSE_URL, OWNERSHIP_NOTICE } from '@/content/licenses';
import licenses from '@/content/thirdPartyLicenses.json';
import { LicensesScreen } from './LicensesScreen';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
  useFocusEffect: (effect: () => void) => jest.requireActual('react').useEffect(effect, [effect]),
}));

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

  it('links to the open source licenses without listing them', async () => {
    const { findByLabelText, queryByText } = await render(<LicensesScreen />);

    expect(queryByText(licenses.packages[0].name)).toBeNull();
    await fireEvent.press(await findByLabelText('Licencias de código abierto'));
    expect(mockNavigate).toHaveBeenCalledWith('OpenSourceLicenses');
  });

  it('returns to Profile with the Android back button', async () => {
    const addListener = jest.spyOn(BackHandler, 'addEventListener');
    await render(<LicensesScreen />);

    const onBack = addListener.mock.calls.at(-1)?.[1] as () => boolean;

    expect(onBack()).toBe(true);
    expect(mockNavigate).toHaveBeenCalledWith('Profile');
  });
});

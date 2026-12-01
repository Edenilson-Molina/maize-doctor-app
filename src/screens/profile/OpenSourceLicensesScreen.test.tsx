import { render, fireEvent } from '@testing-library/react-native';
import { BackHandler } from 'react-native';
import licenses from '@/content/thirdPartyLicenses.json';
import { OpenSourceLicensesScreen } from './OpenSourceLicensesScreen';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
  useFocusEffect: (effect: () => void) => jest.requireActual('react').useEffect(effect, [effect]),
}));

jest.mock('@/content/thirdPartyLicenses.json', () => {
  const actual = jest.requireActual('@/content/thirdPartyLicenses.json');
  const [first, ...rest] = actual.packages;
  const bare = rest.find((p: { text: number | null }) => p.text === null);
  return {
    ...actual,
    packages: [first, bare, ...rest.filter((p: unknown) => p !== bare)],
  };
});

describe('OpenSourceLicensesScreen', () => {
  it('ships a license text for the font packages and reveals it on demand', async () => {
    const font = licenses.packages.find(
      (p) => p.name === '@expo-google-fonts/atkinson-hyperlegible',
    );
    expect(licenses.texts[font?.text ?? -1]).toContain('SIL Open Font License');

    const { findByLabelText, findByText, queryByText } = await render(<OpenSourceLicensesScreen />);
    const first = licenses.packages[0];
    const body = licenses.texts[first.text ?? -1];

    expect(queryByText(body)).toBeNull();
    await fireEvent.press(await findByLabelText(`${first.name} ${first.version}`));
    expect(await findByText(body)).toBeTruthy();
  });

  it('says so when a package ships no license text', async () => {
    const bare = licenses.packages[1];
    expect(bare.text).toBeNull();

    const { findByLabelText, findByText } = await render(<OpenSourceLicensesScreen />);

    await fireEvent.press(await findByLabelText(`${bare.name} ${bare.version}`));
    expect(await findByText(/El paquete no incluye el texto de la licencia\./)).toBeTruthy();
  });

  it('returns to Licenses with the Android back button', async () => {
    const addListener = jest.spyOn(BackHandler, 'addEventListener');
    await render(<OpenSourceLicensesScreen />);

    const onBack = addListener.mock.calls.at(-1)?.[1] as () => boolean;

    expect(onBack()).toBe(true);
    expect(mockNavigate).toHaveBeenCalledWith('Licenses');
  });
});

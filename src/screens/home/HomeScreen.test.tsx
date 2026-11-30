import { render, fireEvent } from '@testing-library/react-native';
import { HomeScreen } from './HomeScreen';

const mockNavigate = jest.fn();
const mockTabNavigate = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({
      navigate: mockTabNavigate,
    }),
  };
});

jest.mock('@/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'u1', name: 'Carlos Mendoza', email: 'carlos@ejemplo.com' },
  }),
}));

function renderHomeScreen() {
  const navigation = {
    navigate: mockNavigate,
    goBack: jest.fn(),
  } as any;
  const route = { key: 'HomeMain', name: 'HomeMain' as const, params: undefined };
  return render(<HomeScreen navigation={navigation} route={route} />);
}

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders farmer greeting and environmental metrics', async () => {
    const { findByText } = await renderHomeScreen();

    expect(await findByText('Hola, Carlos')).toBeTruthy();
    expect(await findByText('Temperatura')).toBeTruthy();
    expect(await findByText('Humedad')).toBeTruthy();
    expect(await findByText('Dónde tomó sus fotos')).toBeTruthy();
  });

  it('shows a photo of each of the nine things it recognises', async () => {
    const { findByText, getByLabelText, findByLabelText } = await renderHomeScreen();

    expect(await findByText('¿Qué puede reconocer la app?')).toBeTruthy();
    await fireEvent.press(getByLabelText('Ver ejemplo de Gusano cogollero'));

    expect(await findByLabelText('Foto de ejemplo: Gusano cogollero')).toBeTruthy();
  });

  it('shows no invented weather figures without real data', async () => {
    const { findAllByText, queryByText } = await renderHomeScreen();

    expect(await findAllByText('Sin dato')).toHaveLength(4);
    expect(queryByText('24°C')).toBeNull();
    expect(queryByText('Cuidado')).toBeNull();
  });

  it('does not show a made-up field location', async () => {
    const { findByText, queryByText } = await renderHomeScreen();

    await findByText('Hola, Carlos');
    expect(queryByText('Campo Norte, Sector B')).toBeNull();
  });

  it('opens the history tab from Ver todo', async () => {
    const { findByLabelText } = await renderHomeScreen();

    await fireEvent.press(await findByLabelText('Ver todo'));

    expect(mockTabNavigate).toHaveBeenCalledWith('History');
  });

  it('renders the interactive field coverage map with geolocalized scans', async () => {
    const { findByTestId } = await renderHomeScreen();

    expect(await findByTestId('field-coverage-map')).toBeTruthy();
  });

  it('navigates to Scan tab when the main button is pressed', async () => {
    const { findByLabelText } = await renderHomeScreen();

    const fab = await findByLabelText('Revisar una hoja');
    await fireEvent.press(fab);

    expect(mockTabNavigate).toHaveBeenCalledWith('Scan');
  });

  it('navigates to ScanDetail when a recent scan card is pressed', async () => {
    const { findAllByLabelText } = await renderHomeScreen();

    const scanCards = await findAllByLabelText(/Ver revisión de/);
    expect(scanCards.length).toBeGreaterThan(0);

    await fireEvent.press(scanCards[0]);
    expect(mockNavigate).toHaveBeenCalledWith(
      'ScanDetail',
      expect.objectContaining({ scanId: expect.any(String) })
    );
  });

  it('opens AgroclimaticModal when an environmental card is pressed', async () => {
    const { findByTestId, findByText } = await renderHomeScreen();

    const tempCard = await findByTestId('weather-card-temperatura');
    await fireEvent.press(tempCard);

    expect(await findByTestId('agroclimatic-modal')).toBeTruthy();
    expect(await findByText('¿Cómo está el tiempo para su maíz?')).toBeTruthy();
  });

  it('opens AgroclimaticModal when weather status badge is pressed', async () => {
    const { findByTestId } = await renderHomeScreen();

    const badge = await findByTestId('weather-status-badge');
    await fireEvent.press(badge);

    expect(await findByTestId('agroclimatic-modal')).toBeTruthy();
  });
});

import { fireEvent, render } from '@testing-library/react-native';
import { AgroclimaticModal } from './AgroclimaticModal';
import { SeverityGuide } from './SeverityGuide';
import { SEVERITY_DISCLAIMER } from '@/content/severity';
import { getAgroclimaticGuidance, isFreshWeather } from '@/services/weather/weatherService';
import type { WeatherData } from '@/services/weather/weatherTypes';
import { ForgotPasswordScreen } from '@/screens/auth/ForgotPasswordScreen';

const HOUR = 60 * 60 * 1000;

const weather = (source: WeatherData['source'], age: number): WeatherData => ({
  temperature: 35,
  humidity: 60,
  windSpeed: 8,
  soilStatus: 'Adecuada',
  timestamp: Date.now() - age,
  source,
});

describe('review fixes', () => {
  it('names the disease the actions belong to when the app is not sure', async () => {
    const { findByText } = await render(<SeverityGuide label="common_rust" isUnsure />);

    expect(await findByText('Si es Roya, ¿qué hacer?')).toBeTruthy();
  });

  it('asks to compare descriptions, not drawings of spots', () => {
    expect(SEVERITY_DISCLAIMER).toBe(
      'La app no mide cuánto daño hay. Toque la descripción que más se parezca a su hoja.',
    );
  });

  it('trusts only live or recent weather for advice', () => {
    expect(isFreshWeather(weather('live', 0))).toBe(true);
    expect(isFreshWeather(weather('cached', 2 * HOUR))).toBe(true);
    expect(isFreshWeather(weather('cached', 7 * HOUR))).toBe(false);
    expect(isFreshWeather(weather('offline_default', 0))).toBe(false);
  });

  it('gives no advice from an old reading', async () => {
    const { findByText, queryByText } = await render(
      <AgroclimaticModal visible onClose={jest.fn()} weather={weather('cached', 48 * HOUR)} />,
    );

    expect(await findByText('Sin dato')).toBeTruthy();
    expect(queryByText('Qué hacer')).toBeNull();
  });

  it('does not call heat harmless', () => {
    expect(getAgroclimaticGuidance('temperature', weather('live', 0)).statusBadge).toBe(
      'Sin peligro de roya',
    );
  });

  it('addresses the farmer as usted when recovering a password', async () => {
    const { findByText, getByText } = await render(
      <ForgotPasswordScreen navigation={{ navigate: jest.fn() } as never} route={{} as never} />,
    );

    expect(await findByText('¿Olvidó su contraseña?')).toBeTruthy();
    await fireEvent.press(getByText('Enviar instrucciones'));
    expect(await findByText('Escriba su correo.')).toBeTruthy();
  });
});

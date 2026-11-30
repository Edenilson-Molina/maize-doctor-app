import { render, fireEvent } from '@testing-library/react-native';
import { AgroclimaticModal } from './AgroclimaticModal';
import { type WeatherData } from '@/services/weather/weatherTypes';

const mockWeather: WeatherData = {
  temperature: 25,
  humidity: 85,
  windSpeed: 18,
  soilStatus: 'Adecuada',
  timestamp: Date.now(),
  source: 'live',
};

describe('AgroclimaticModal', () => {
  it('shows no advice without real data', async () => {
    const { findByText, queryByText } = await render(
      <AgroclimaticModal
        visible
        onClose={jest.fn()}
        selectedMetric="temperature"
        weather={{ ...mockWeather, source: 'offline_default' }}
      />,
    );

    expect(await findByText('Sin dato')).toBeTruthy();
    expect(queryByText('25 °C')).toBeNull();
    expect(queryByText('Qué hacer')).toBeNull();
  });

  it('renders modal with guidance and switches tabs', async () => {
    const handleClose = jest.fn();
    const { findByText, findByTestId, findAllByText } = await render(
      <AgroclimaticModal
        visible={true}
        onClose={handleClose}
        selectedMetric="temperature"
        weather={mockWeather}
      />
    );

    expect(await findByText('¿Cómo está el tiempo para su maíz?')).toBeTruthy();
    expect(await findByText('25 °C')).toBeTruthy();
    expect((await findAllByText(/roya/i)).length).toBeGreaterThan(0);

    // Switch to Wind tab
    const windTab = await findByTestId('tab-wind');
    await fireEvent.press(windTab);

    expect(await findByText('18 km/h')).toBeTruthy();
    const elementsAboutWind = await findAllByText(/viento/i);
    expect(elementsAboutWind.length).toBeGreaterThan(0);

    // Close button
    const closeBtn = await findByTestId('close-agroclimatic-modal');
    await fireEvent.press(closeBtn);
    expect(handleClose).toHaveBeenCalled();
  });
});

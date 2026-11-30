import * as SecureStore from 'expo-secure-store';
import { getLocationCoordinates, type Coordinates } from '@/utils/location';
import { logger } from '@/lib/logger';
import {
  type WeatherData,
  type SoilMoistureStatus,
  type AgroclimaticMetric,
  type MetricGuidance,
} from './weatherTypes';

const WEATHER_CACHE_KEY = 'doctor_maiz_weather_cache';

export const DEFAULT_OFFLINE_WEATHER: WeatherData = {
  temperature: 24,
  humidity: 65,
  windSpeed: 12,
  soilStatus: 'Adecuada',
  timestamp: 0,
  source: 'offline_default',
};

let inMemoryWeather: WeatherData = { ...DEFAULT_OFFLINE_WEATHER };

export function resetWeatherState(): void {
  inMemoryWeather = { ...DEFAULT_OFFLINE_WEATHER };
}

export function classifySoilMoisture(volumetricMoisture?: number | null): SoilMoistureStatus {
  if (volumetricMoisture === null || volumetricMoisture === undefined) {
    return 'Sin dato';
  }
  if (volumetricMoisture < 0.15) {
    return 'Seca';
  }
  if (volumetricMoisture > 0.38) {
    return 'Exceso de Agua';
  }
  return 'Adecuada';
}

const MAX_ADVICE_AGE_MS = 6 * 60 * 60 * 1000;

/**
 * Tells whether a reading is recent enough to base advice on it.
 *
 * @param {WeatherData} data Reading to check.
 * @returns {boolean} True for a live reading or one cached in the last 6 hours.
 */
export function isFreshWeather(data: WeatherData): boolean {
  if (data.source === 'live') return true;
  return data.source === 'cached' && Date.now() - data.timestamp < MAX_ADVICE_AGE_MS;
}

export function getLatestWeather(): WeatherData {
  return inMemoryWeather;
}

export async function loadCachedWeather(): Promise<WeatherData | null> {
  try {
    const raw = await SecureStore.getItemAsync(WEATHER_CACHE_KEY);
    if (raw) {
      const parsed: WeatherData = JSON.parse(raw);
      parsed.source = 'cached';
      inMemoryWeather = parsed;
      return parsed;
    }
  } catch (error) {
    logger.warn('No se pudo leer la caché local del clima', error);
  }
  return null;
}

export async function fetchWeather(
  targetCoords?: Coordinates | null,
  timeoutMs = 3500
): Promise<WeatherData> {
  let coords = targetCoords;
  if (!coords) {
    try {
      coords = await getLocationCoordinates(1500);
    } catch {
      coords = null;
    }
  }

  // If no GPS coordinates, fallback to cached or default
  if (!coords) {
    const cached = await loadCachedWeather();
    if (cached) return cached;
    return inMemoryWeather;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,soil_moisture_0_to_1cm&wind_speed_unit=kmh`;

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (response.ok) {
      const data = await response.json();
      if (data?.current) {
        const liveWeather: WeatherData = {
          temperature: Math.round(data.current.temperature_2m ?? 24),
          humidity: Math.round(data.current.relative_humidity_2m ?? 65),
          windSpeed: Math.round(data.current.wind_speed_10m ?? 12),
          soilStatus: classifySoilMoisture(data.current.soil_moisture_0_to_1cm),
          timestamp: Date.now(),
          source: 'live',
          latitude: coords.latitude,
          longitude: coords.longitude,
        };

        inMemoryWeather = liveWeather;
        try {
          await SecureStore.setItemAsync(WEATHER_CACHE_KEY, JSON.stringify(liveWeather));
        } catch (saveError) {
          logger.warn('No se pudo guardar la caché de clima', saveError);
        }

        return liveWeather;
      }
    }
  } catch (netError) {
    clearTimeout(timer);
    logger.warn('Fallo de red al consultar Open-Meteo, usando offline-first', netError);
  }

  // Offline Fallback: load cached from SecureStore
  const cached = await loadCachedWeather();
  if (cached) {
    return cached;
  }

  return inMemoryWeather;
}

export function getAgroclimaticGuidance(
  metric: AgroclimaticMetric,
  data: WeatherData
): MetricGuidance {
  switch (metric) {
    case 'temperature': {
      const val = data.temperature;
      const isRustRisk = val >= 20 && val <= 28;
      return {
        title: 'Temperatura',
        metricLabel: 'Temperatura',
        currentValueDisplay: `${val} °C`,
        riskStatus: isRustRisk ? 'alert' : 'favorable',
        statusBadge: isRustRisk ? 'Puede salir roya' : 'Sin peligro de roya',
        agronomicDescription:
          'Con 20 a 28 grados y hojas mojadas, la roya y el tizón crecen más rápido.',
        fieldRecommendation: isRustRisk
          ? 'Revise las hojas de en medio, por las dos caras. Si ve granitos o manchas, tome una foto.'
          : 'Siga revisando su maíz una vez por semana.',
      };
    }
    case 'humidity': {
      const val = data.humidity;
      const isHighHumidity = val > 80;
      return {
        title: 'Humedad del aire',
        metricLabel: 'Humedad',
        currentValueDisplay: `${val} %`,
        riskStatus: isHighHumidity ? 'alert' : 'favorable',
        statusBadge: isHighHumidity ? 'Mucha humedad' : 'Humedad normal',
        agronomicDescription:
          'Si hay mucha humedad y la hoja pasa mojada varias horas, los hongos entran más fácil.',
        fieldRecommendation: isHighHumidity
          ? 'No aplique productos con la hoja mojada. Espere a que se seque.'
          : 'La hoja se seca bien. Hay menos peligro de hongos.',
      };
    }
    case 'soil': {
      const status = data.soilStatus;
      const isAlert = status === 'Exceso de Agua';
      const isWarning = status === 'Seca' || status === 'Sin dato';
      return {
        title: 'Agua en la tierra',
        metricLabel: 'Agua en la tierra',
        currentValueDisplay: status,
        riskStatus: isAlert ? 'alert' : isWarning ? 'warning' : 'favorable',
        statusBadge: isAlert
          ? 'Demasiada agua'
          : status === 'Seca'
            ? 'Tierra seca'
            : status === 'Sin dato'
              ? 'Sin dato'
              : 'Agua suficiente',
        agronomicDescription:
          'Indica si la raíz del maíz tiene poca, suficiente o demasiada agua.',
        fieldRecommendation: isAlert
          ? 'No riegue. Abra zanjas para que salga el agua.'
          : status === 'Seca'
            ? 'Riegue si puede, o deje rastrojo sobre la tierra. Una planta con sed atrae más al gusano.'
            : status === 'Sin dato'
              ? 'Toque la tierra para saber si está seca o mojada.'
              : 'Siga como hasta ahora.',
      };
    }
    case 'wind': {
      const val = data.windSpeed;
      const isHighWind = val > 15;
      return {
        title: 'Viento',
        metricLabel: 'Viento',
        currentValueDisplay: `${val} km/h`,
        riskStatus: isHighWind ? 'alert' : 'favorable',
        statusBadge: isHighWind ? 'No fumigue ahora' : 'Puede fumigar',
        agronomicDescription:
          'Con viento fuerte, lo que se aplica se va a otro lado y las enfermedades viajan.',
        fieldRecommendation: isHighWind
          ? 'Espere a que baje el viento, temprano en la mañana o al atardecer.'
          : 'El viento está suave para aplicar.',
      };
    }
  }
}

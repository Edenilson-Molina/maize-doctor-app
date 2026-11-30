import { Text, View } from 'react-native';
import { MoreInfo } from './MoreInfo';
import { DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';

interface ScanFactsProps {
  label: DiagnosisClass;
  createdAt: Date;
  temperature: number | null;
  humidity: number | null;
  hasPlace: boolean;
}

/**
 * Date, weather, place and scientific name, collapsed by default.
 *
 * @param {ScanFactsProps} props Facts recorded with the photo.
 * @returns {JSX.Element} The collapsed section.
 */
export function ScanFacts({ label, createdAt, temperature, humidity, hasPlace }: ScanFactsProps) {
  const { scientificName } = DIAGNOSIS_MAP[label];
  const date = createdAt.toLocaleDateString('es-SV', { day: 'numeric', month: 'long' });
  const time = createdAt.toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit' });
  const facts = [
    `Fecha: ${date}, ${time}`,
    `Temperatura: ${temperature === null ? 'Sin dato' : `${temperature} °C`}`,
    `Humedad: ${humidity === null ? 'Sin dato' : `${humidity} %`}`,
    hasPlace ? 'Lugar guardado' : 'Lugar: Sin dato',
    ...(scientificName ? [`Nombre científico: ${scientificName}`] : []),
  ];

  return (
    <View className="bg-surface-container-lowest rounded-xl px-stack-md border border-surface-variant mt-stack-md">
      <MoreInfo>
        {facts.map((fact) => (
          <Text key={fact} className="font-inter text-body-md text-on-surface">
            {fact}
          </Text>
        ))}
      </MoreInfo>
    </View>
  );
}

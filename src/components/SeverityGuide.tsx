import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from './Icon';
import { MoreInfo } from './MoreInfo';
import { SeverityLeaf } from './SeverityLeaf';
import {
  SEVERITY_DISCLAIMER,
  SEVERITY_EXPERT_NOTE,
  SEVERITY_GUIDE,
  type SeverityLevel,
} from '@/content/severity';
import { DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';

interface SeverityGuideProps {
  label: DiagnosisClass;
  isUnsure?: boolean;
}

/**
 * "What to do" card: the farmer picks the damage level and sees its actions.
 *
 * A healthy leaf opens on its first level, which is safe to assume.
 *
 * @param {SeverityGuideProps} props Diagnosed class.
 * @returns {JSX.Element} The guide card.
 */
export function SeverityGuide({ label, isUnsure = false }: SeverityGuideProps) {
  const { levels } = SEVERITY_GUIDE[label];
  const [openKey, setOpenKey] = useState<string | null>(label === 'healthy' ? 'optimal' : null);

  return (
    <View
      className="bg-surface-container-lowest rounded-xl p-stack-md border border-surface-variant shadow-sm mt-stack-md"
      style={{ borderLeftWidth: 4, borderLeftColor: '#3f6653' }}
    >
      <View className="flex-row items-center gap-2">
        <Icon name="hand-back-right-outline" size={24} color="#1f5c40" />
        <Text className="flex-1 font-hanken-semibold text-headline-sm text-on-surface">
          {isUnsure ? `Si es ${DIAGNOSIS_MAP[label].label}, ¿qué hacer?` : '¿Qué hacer?'}
        </Text>
      </View>
      <Text className="font-body text-body-md text-on-surface-variant mt-2 mb-stack-sm">
        {SEVERITY_DISCLAIMER}
      </Text>

      {levels.map((level, index) => (
        <SeverityRow
          key={level.key}
          level={level}
          position={index + 1}
          isOpen={openKey === level.key}
          onToggle={() => setOpenKey(openKey === level.key ? null : level.key)}
        />
      ))}

      {label !== 'healthy' || openKey === 'watch' ? (
        <Text className="font-body text-body-md text-on-surface mt-2">{SEVERITY_EXPERT_NOTE}</Text>
      ) : null}
    </View>
  );
}

function SeverityRow({
  level,
  position,
  isOpen,
  onToggle,
}: {
  level: SeverityLevel;
  position: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <View
      className="rounded-lg border mb-2 overflow-hidden"
      style={{
        backgroundColor: isOpen ? '#f3f4f5' : '#ffffff',
        borderColor: level.accentColor,
        borderWidth: isOpen ? 2 : 1,
      }}
    >
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityLabel={`Nivel ${position}: ${level.title}`}
        className="flex-row items-center gap-3 p-3 min-h-touch-target"
      >
        <SeverityLeaf level={level.key} />
        <View className="flex-1">
          <Text className="font-hanken-semibold text-body-lg text-on-surface">{level.title}</Text>
          <Text className="font-body text-body-md text-on-surface-variant mt-0.5">
            {level.extent}
          </Text>
        </View>
        <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={24} color="#414844" />
      </Pressable>

      {isOpen ? (
        <View className="px-3 pb-3 gap-stack-sm">
          <SeverityDetail title="Qué hacer" icon="check-circle-outline" items={level.actions} />
          <SeverityDetail title="Qué se ve" icon="eye-outline" items={level.signs} />
          <MoreInfo>
            <Text className="font-body text-label-md text-on-surface-variant">
              {level.scientificScale}
            </Text>
          </MoreInfo>
        </View>
      ) : null}
    </View>
  );
}

function SeverityDetail({
  title,
  icon,
  items,
}: {
  title: string;
  icon: 'check-circle-outline' | 'eye-outline';
  items: string[];
}) {
  return (
    <View>
      <View className="flex-row items-center gap-2 mb-1">
        <Icon name={icon} size={20} color="#1f5c40" />
        <Text className="font-hanken-semibold text-body-md text-on-surface">{title}</Text>
      </View>
      {items.map((item) => (
        <View key={item} className="flex-row gap-2 items-start mb-1">
          <Text className="font-body text-body-md text-on-surface">•</Text>
          <Text className="flex-1 font-body text-body-md text-on-surface">{item}</Text>
        </View>
      ))}
    </View>
  );
}

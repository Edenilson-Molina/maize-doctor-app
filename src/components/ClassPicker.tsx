import { Image, Pressable, Text, View } from 'react-native';
import { Icon } from './Icon';
import { CLASS_PHOTOS } from '@/content/classPhotos';
import { DIAGNOSIS_CLASSES, DIAGNOSIS_MAP, type DiagnosisClass } from '@/content/diagnosis';

interface ClassPickerProps {
  selected: DiagnosisClass | null;
  onSelect: (label: DiagnosisClass) => void;
}

/**
 * Grid to choose a class by tapping its photo.
 *
 * @param {ClassPickerProps} props Current choice and change handler.
 * @returns {JSX.Element} The grid.
 */
export function ClassPicker({ selected, onSelect }: ClassPickerProps) {
  return (
    <View className="flex-row flex-wrap justify-between">
      {DIAGNOSIS_CLASSES.map((label) => {
        const isSelected = selected === label;
        return (
          <Pressable
            key={label}
            onPress={() => onSelect(label)}
            accessibilityRole="button"
            accessibilityLabel={DIAGNOSIS_MAP[label].label}
            accessibilityState={{ selected: isSelected }}
            className="rounded-xl overflow-hidden mb-2 bg-surface-container-lowest"
            style={{ width: '32%', borderWidth: 3, borderColor: isSelected ? '#012d1d' : '#e1e3e4' }}
          >
            <Image source={CLASS_PHOTOS[label]} style={{ width: '100%', height: undefined, aspectRatio: 1 }} />
            {isSelected ? (
              <View className="absolute top-1 right-1 rounded-full bg-primary p-0.5">
                <Icon name="check" size={18} color="#ffffff" />
              </View>
            ) : null}
            <Text className="font-body text-label-md text-on-surface text-center p-1">
              {DIAGNOSIS_MAP[label].label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

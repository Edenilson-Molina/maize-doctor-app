import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from './Icon';

/**
 * Collapsed section for technical data that most people do not need.
 *
 * @param {{children: ReactNode}} props Content revealed when the section opens.
 * @returns {JSX.Element} The toggle and, when open, its content.
 */
export function MoreInfo({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View>
      <Pressable
        onPress={() => setIsOpen((open) => !open)}
        accessibilityRole="button"
        accessibilityLabel="Más información"
        accessibilityState={{ expanded: isOpen }}
        className="flex-row items-center justify-between min-h-touch-target"
      >
        <Text className="font-inter text-body-md text-primary">Más información</Text>
        <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={24} color="#012d1d" />
      </Pressable>
      {isOpen ? <View className="gap-stack-sm pb-2">{children}</View> : null}
    </View>
  );
}

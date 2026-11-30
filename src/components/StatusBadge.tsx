import { Text, View } from 'react-native';
import { Icon } from './Icon';
import { STATUS_INFO, type StatusKey } from '@/content/status';

/**
 * Status told with colour, icon and word at once.
 *
 * @param {{status: StatusKey}} props Status to show.
 * @returns {JSX.Element} The badge.
 */
export function StatusBadge({ status }: { status: StatusKey }) {
  const info = STATUS_INFO[status];

  return (
    <View
      className="flex-row items-center gap-2 self-start rounded-full px-3 py-1.5"
      style={{ backgroundColor: info.background }}
    >
      <Icon name={info.icon} size={20} color={info.color} />
      <Text className="font-hanken-semibold text-body-md" style={{ color: info.color }}>
        {info.label}
      </Text>
    </View>
  );
}

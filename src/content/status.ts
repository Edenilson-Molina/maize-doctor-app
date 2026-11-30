export type StatusKey = 'ok' | 'watch' | 'act';

export interface StatusInfo {
  label: string;
  icon: 'check-circle' | 'eye' | 'alert';
  color: string;
  background: string;
}

export const STATUS_INFO: Record<StatusKey, StatusInfo> = {
  ok: { label: 'Bien', icon: 'check-circle', color: '#1f5c40', background: '#d8f3e3' },
  watch: { label: 'Vigile', icon: 'eye', color: '#6b4514', background: '#ffe4c4' },
  act: { label: 'Actúe pronto', icon: 'alert', color: '#93000a', background: '#ffdad6' },
};

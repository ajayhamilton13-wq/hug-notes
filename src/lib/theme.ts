import { useColorScheme } from 'react-native';

import { useStore } from './store';

const light = {
  scheme: 'light' as 'light' | 'dark',
  bg: '#FFF8F0',
  card: '#FFFFFF',
  text: '#3D2C24',
  muted: '#8A766B',
  border: '#F0E2D6',
  accent: '#E08A5F',
  accentSoft: '#FBE3D3',
  onAccent: '#FFFFFF',
  green: '#4FAE6C',
  best: '#F2B92E',
  good: '#5CC398',
  bad: '#7FA4E0',
  tint: { best: '#FFF2CF', good: '#DFF5EA', bad: '#E1EAFA' },
};

const dark: typeof light = {
  scheme: 'dark',
  bg: '#1E1916',
  card: '#2A2420',
  text: '#F6ECE4',
  muted: '#B5A398',
  border: '#3A322C',
  accent: '#F0A07A',
  accentSoft: '#4A3328',
  onAccent: '#1E1916',
  green: '#6CCB88',
  best: '#F2C14E',
  good: '#6FD3A8',
  bad: '#94B4EA',
  tint: { best: '#3A3220', good: '#1F3329', bad: '#222B3B' },
};

export type Theme = typeof light;

export function useTheme(): Theme {
  const system = useColorScheme();
  const { settings } = useStore();
  const scheme = settings.theme === 'system' ? system : settings.theme;
  return scheme === 'dark' ? dark : light;
}

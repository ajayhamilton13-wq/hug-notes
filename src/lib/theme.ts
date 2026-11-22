import { useColorScheme } from 'react-native';

import { useStore } from './store';

export const FONTS = {
  regular: 'Nunito_400Regular',
  italic: 'Nunito_400Regular_Italic',
  semi: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  black: 'Nunito_800ExtraBold',
};

const light = {
  scheme: 'light' as 'light' | 'dark',
  bg: '#FFF7EE',
  card: '#FFFFFF',
  cardAlt: '#FFF1E2',
  text: '#3B2A22',
  muted: '#8C7A70',
  border: '#F1E3D5',
  accent: '#E8875A',
  accentSoft: '#FDE6D6',
  onAccent: '#FFFFFF',
  green: '#5DB57E',
  best: '#F6C453',
  good: '#7ED3B0',
  bad: '#98B6EC',
  tint: { best: '#FFF3D1', good: '#E2F6EC', bad: '#E3ECFB' },
  hero: ['#FFE3CC', '#FFF0E0'] as [string, string],
  shadow: 'rgba(120, 72, 40, 0.10)',
  blob: ['#FFD9BE', '#DDF1E6', '#E1E9FB'],
};

const dark: typeof light = {
  scheme: 'dark',
  bg: '#1C1714',
  card: '#28211D',
  cardAlt: '#30271F',
  text: '#F7ECE3',
  muted: '#B4A296',
  border: '#3A302A',
  accent: '#F09A70',
  accentSoft: '#47302A',
  onAccent: '#1C1714',
  green: '#6FCB90',
  best: '#F3C766',
  good: '#78D2AE',
  bad: '#9AB7EA',
  tint: { best: '#3A321F', good: '#1F3329', bad: '#222B3B' },
  hero: ['#3A2A21', '#2A211C'],
  shadow: 'rgba(0, 0, 0, 0.35)',
  blob: ['#3B2A22', '#22322A', '#252C3C'],
};

export type Theme = typeof light;

export function useTheme(): Theme {
  const system = useColorScheme();
  const { settings } = useStore();
  const scheme = settings.theme === 'system' ? system : settings.theme;
  return scheme === 'dark' ? dark : light;
}

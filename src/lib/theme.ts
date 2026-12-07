import { useColorScheme } from 'react-native';

import { useStore } from './store';

export const FONTS = {
  regular: 'Nunito_400Regular',
  italic: 'Nunito_400Regular_Italic',
  semi: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  black: 'Nunito_800ExtraBold',
  display: 'Fredoka_600SemiBold',
};

// v2 "cocoa & honey" palette (Figma page "v2 · Redesign"), matched to the bear artwork.
const light = {
  scheme: 'light' as 'light' | 'dark',
  bg: '#FFF6EC',
  card: '#FFFFFF',
  cardAlt: '#FBEBDA',
  text: '#3F2718',
  muted: '#8C6E5A',
  border: '#F0DECB',
  accent: '#7A4A2B',
  accentSoft: '#FDEBC4',
  onAccent: '#FFFFFF',
  green: '#4E9A5E',
  best: '#F3B54A',
  good: '#7DBF86',
  bad: '#8FA9D6',
  tint: { best: '#FFF0CC', good: '#DDEFD3', bad: '#DDE6F5' },
  hero: ['#FDEBC4', '#FFF6EC'] as [string, string],
  shadow: 'rgba(64, 38, 15, 0.10)',
  blob: ['#FBE3C6', '#DDEFD3', '#DDE6F5'],
};

const dark: typeof light = {
  scheme: 'dark',
  bg: '#1E1611',
  card: '#2A2019',
  cardAlt: '#33271E',
  text: '#F7ECE3',
  muted: '#B9A28F',
  border: '#3D2F25',
  accent: '#F3B54A',
  accentSoft: '#4A3520',
  onAccent: '#2A1A0E',
  green: '#6FCB90',
  best: '#F3C766',
  good: '#8FD3A0',
  bad: '#9AB7EA',
  tint: { best: '#3A321F', good: '#1F3329', bad: '#222B3B' },
  hero: ['#3A2A1E', '#2A2019'],
  shadow: 'rgba(0, 0, 0, 0.35)',
  blob: ['#3A2A1E', '#22322A', '#252C3C'],
};

export type Theme = typeof light;

export function useTheme(): Theme {
  const system = useColorScheme();
  const { settings } = useStore();
  const scheme = settings.theme === 'system' ? system : settings.theme;
  return scheme === 'dark' ? dark : light;
}

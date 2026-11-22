import { getLocales } from 'expo-localization';
import { I18n } from 'i18n-js';

import en from '@/locales/en.json';
import es from '@/locales/es.json';
import fr from '@/locales/fr.json';
import pt from '@/locales/pt.json';

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'pt', label: 'Português' },
];

export const i18n = new I18n({ en, es, fr, pt });
i18n.defaultLocale = 'en';
i18n.enableFallback = true;

export const t = (key: string, opts?: Record<string, unknown>) => i18n.t(key, opts);

export function deviceLanguage() {
  const code = getLocales()[0]?.languageCode ?? 'en';
  return LANGUAGES.some((l) => l.code === code) ? code : 'en';
}

/** Locale for date/time formatting: keep the phone's region when it matches the chosen language. */
export function intlLocale() {
  const tag = getLocales()[0]?.languageTag;
  if (tag && tag.split('-')[0] === i18n.locale) return tag;
  return i18n.locale;
}

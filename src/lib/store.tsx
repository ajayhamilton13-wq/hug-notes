import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { computeStreak } from './dates';
import { deviceLanguage, i18n } from './i18n';

export type Rating = 'best' | 'good' | 'bad';
export type Answer = { text?: string; choices?: string[]; other?: string };
export type Entry = { date: string; answers: Record<string, Answer>; rating?: Rating; done: boolean; updatedAt: number };
export type Settings = {
  onboarded: boolean;
  name: string;
  language: string;
  theme: 'system' | 'light' | 'dark';
  reminder: { enabled: boolean; hour: number; minute: number };
};
export type EntryPatch = Partial<Omit<Entry, 'answers' | 'date'>> & { answers?: Record<string, Answer> };

const KEY_SETTINGS = 'hug.settings.v1';
const KEY_ENTRIES = 'hug.entries.v1';

const defaultSettings = (): Settings => ({
  onboarded: false,
  name: '',
  language: deviceLanguage(),
  theme: 'system',
  reminder: { enabled: true, hour: 20, minute: 30 },
});

type Store = {
  ready: boolean;
  settings: Settings;
  entries: Record<string, Entry>;
  streak: number;
  updateSettings: (patch: Partial<Settings>) => void;
  saveEntry: (date: string, patch: EntryPatch) => void;
  resetAll: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const settingsRef = useRef(settings);
  const entriesRef = useRef(entries);

  useEffect(() => {
    (async () => {
      try {
        const [s, e] = await Promise.all([AsyncStorage.getItem(KEY_SETTINGS), AsyncStorage.getItem(KEY_ENTRIES)]);
        if (s) settingsRef.current = { ...defaultSettings(), ...JSON.parse(s) };
        if (e) entriesRef.current = JSON.parse(e);
      } catch {
        // Corrupt or unavailable storage: start fresh rather than crash.
      }
      i18n.locale = settingsRef.current.language;
      setSettings(settingsRef.current);
      setEntries(entriesRef.current);
      setReady(true);
    })();
  }, []);

  const value = useMemo<Store>(() => {
    const doneKeys = new Set(Object.values(entries).filter((x) => x.done).map((x) => x.date));
    return {
      ready,
      settings,
      entries,
      streak: computeStreak(doneKeys),
      updateSettings: (patch) => {
        const next = { ...settingsRef.current, ...patch };
        settingsRef.current = next;
        i18n.locale = next.language;
        setSettings(next);
        AsyncStorage.setItem(KEY_SETTINGS, JSON.stringify(next));
      },
      saveEntry: (date, patch) => {
        const prev = entriesRef.current[date] ?? { date, answers: {}, done: false, updatedAt: 0 };
        const next: Entry = {
          ...prev,
          ...patch,
          date,
          answers: { ...prev.answers, ...(patch.answers ?? {}) },
          updatedAt: Date.now(),
        };
        const all = { ...entriesRef.current, [date]: next };
        entriesRef.current = all;
        setEntries(all);
        AsyncStorage.setItem(KEY_ENTRIES, JSON.stringify(all));
      },
      resetAll: async () => {
        await AsyncStorage.multiRemove([KEY_SETTINGS, KEY_ENTRIES]);
        settingsRef.current = defaultSettings();
        i18n.locale = settingsRef.current.language;
        entriesRef.current = {};
        setSettings(settingsRef.current);
        setEntries({});
      },
    };
  }, [ready, settings, entries]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

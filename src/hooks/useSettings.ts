'use client';

import { useCallback, useEffect, useState } from 'react';
import { Settings } from '@/types/note';
import { loadSettings, saveSettings } from '@/services/noteService';
import { TKey, translations } from '@/i18n/translations';

export function applySettingsToDocument(settings: Settings): void {
  if (typeof window === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', settings.theme === 'dark');
  root.classList.remove('size-small', 'size-medium', 'size-large');
  root.classList.add(`size-${settings.textSize}`);
  root.lang = settings.language;
  root.dir = settings.language === 'fa' ? 'rtl' : 'ltr';
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  useEffect(() => {
    applySettingsToDocument(settings);
    saveSettings(settings);
  }, [settings]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const t = useCallback(
    (key: TKey): string => translations[settings.language][key],
    [settings.language]
  );

  return { settings, update, t };
}

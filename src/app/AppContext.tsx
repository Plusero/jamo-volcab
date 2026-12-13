import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { AppDb } from '../data/db';
import { languageOf, loadSettings, saveSettings } from '../application/settings';
import { loadVocab, type VocabIndex } from '../application/vocab';
import type { Settings } from '../domain/types';
import { MESSAGES, type Messages } from '../i18n/messages';
import {
  applyLanguage, applyPalette, applyTheme, LANGUAGE_STORAGE_KEY, PALETTE_STORAGE_KEY, pageLanguage, THEME_STORAGE_KEY,
} from '../platform/theme';

export type AppState = {
  db: AppDb;
  vocab: VocabIndex;
  settings: Settings;
  /** 当前界面语言的文案 */
  t: Messages;
  updateSettings(patch: Partial<Settings>): Promise<void>;
};

const Ctx = createContext<AppState | null>(null);

/** 页面通过它拿到数据库、词库、设置和文案。 */
export function useApp(): AppState {
  return use(Ctx)!;
}

export const db = new AppDb();

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>();
  const [vocab, setVocab] = useState<VocabIndex>();
  const [error, setError] = useState<unknown>(null);
  if (error) throw error; // 交给 ErrorBoundary

  useEffect(() => {
    loadSettings(db)
      .then((settings) => {
        applyTheme(settings.theme);
        applyPalette(settings.palette);
        setSettings(settings);
      })
      .catch(setError);
  }, []);

  const language = settings && languageOf(settings);
  useEffect(() => {
    if (!language) return;
    applyLanguage(language);
    if (language === vocab?.language) return;
    let live = true;
    loadVocab(language, vocab).then(
      (next) => live && setVocab(next),
      (error: unknown) => live && setError(error),
    );
    return () => { live = false; };
  }, [language, vocab]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === THEME_STORAGE_KEY) {
        const theme = (event.newValue ?? 'system') as Settings['theme'];
        applyTheme(theme);
        setSettings((s) => s && { ...s, theme });
      } else if (event.key === PALETTE_STORAGE_KEY) {
        const palette = (event.newValue ?? 'standard') as NonNullable<Settings['palette']>;
        applyPalette(palette);
        setSettings((s) => s && { ...s, palette });
      } else if (event.key === LANGUAGE_STORAGE_KEY && event.newValue) {
        const language = event.newValue === 'en' ? 'en' : 'zh';
        setSettings((s) => s && { ...s, language });
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  if (!settings || !vocab) return <main className="loading">{MESSAGES[language ?? pageLanguage()].common.loading}</main>;

  const value: AppState = {
    db, settings, vocab,
    // 英文释义加载完成后再切换文案，保留当前页面和学习进度。
    t: MESSAGES[vocab.language],
    async updateSettings(patch) {
      const next = await saveSettings(db, patch);
      applyTheme(next.theme);
      applyPalette(next.palette);
      setSettings(next);
    },
  };
  return <Ctx value={value}>{children}</Ctx>;
}

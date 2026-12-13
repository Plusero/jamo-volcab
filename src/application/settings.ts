import type { AppDb } from '../data/db';
import type { Settings } from '../domain/types';
import { detectLanguage, type Language } from '../i18n/messages';

export const DEFAULT_SETTINGS: Settings = {
  dailyTarget: 60,
  newLimit: 20,
  timeZone: 'Europe/Amsterdam',
  dayBoundaryHour: 4,
  easyButton: false,
  speechRate: 'normal',
  speechMode: 'system',
  speechVoiceURI: null,
  theme: 'system',
  palette: 'standard',
  lastExportAtMs: null,
};

export async function loadSettings(db: AppDb): Promise<Settings> {
  const saved = await db.settings.get('main');
  if (saved) return saved;

  // 旧版用户可能从未改过设置。首次确定语言后保存，避免开始学习后被当成旧用户。
  const existing = (await db.cards.count()) > 0 || (await db.notes.count()) > 0;
  const settings: Settings = {
    ...DEFAULT_SETTINGS,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: existing ? 'zh' : detectLanguage(),
  };
  await db.settings.put(settings, 'main');
  return settings;
}

/** 没有 language 字段的旧设置一直在用中文界面。 */
export const languageOf = (settings: Pick<Settings, 'language'>): Language => settings.language ?? 'zh';

export async function saveSettings(db: AppDb, patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await loadSettings(db)), ...patch };
  await db.settings.put(next, 'main');
  return next;
}

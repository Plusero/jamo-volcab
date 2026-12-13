import type { Settings } from '../domain/types';
import type { Language } from '../i18n/messages';

export const THEME_STORAGE_KEY = 'dutch-vocab-theme';

/** IndexedDB 保存设置；localStorage 仅缓存主题，供 HTML 在首次绘制前读取。 */
export function applyTheme(theme: Settings['theme']): void {
  if (theme === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!.content = theme === 'system' ? 'light dark' : theme;
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    const scheme = meta.dataset.scheme;
    if (theme === 'system') meta.media = `(prefers-color-scheme: ${scheme})`;
    else meta.media = scheme === theme ? 'all' : 'not all';
  }

  try {
    if (theme === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // 与学习提示一样，主题缓存允许在 localStorage 被禁用时跳过；设置仍保存在 IndexedDB。
  }
}

export const PALETTE_STORAGE_KEY = 'dutch-vocab-palette';

/** 配色同样缓存到 localStorage，避免色弱配色用户在启动时先看到标准配色。 */
export function applyPalette(palette: Settings['palette']): void {
  if (palette === 'colorblind') document.documentElement.dataset.palette = palette;
  else delete document.documentElement.dataset.palette;

  try {
    if (palette === 'colorblind') localStorage.setItem(PALETTE_STORAGE_KEY, palette);
    else localStorage.removeItem(PALETTE_STORAGE_KEY);
  } catch {
    // 同上：缓存失败只影响首次绘制，设置仍保存在 IndexedDB。
  }
}

export const LANGUAGE_STORAGE_KEY = 'dutch-vocab-language';

/** 设置 <html lang>，并缓存语言，供启动脚本和应用外的错误页在读取 IndexedDB 前使用。 */
export function applyLanguage(language: Language): void {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // 同上：缓存失败只影响启动前的语言，设置仍保存在 IndexedDB。
  }
}

/** 应用外（错误页、加载中）使用的语言：来自 <html lang>。 */
export const pageLanguage = (): Language => (document.documentElement.lang.startsWith('en') ? 'en' : 'zh');

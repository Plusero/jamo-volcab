// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { applyLanguage, applyPalette, applyTheme, pageLanguage, PALETTE_STORAGE_KEY, THEME_STORAGE_KEY } from '../../src/platform/theme';

const html = readFileSync('index.html', 'utf8');
const themeColorMedia = () => [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')]
  .map((meta) => [meta.dataset.scheme, meta.media]);
const bootstrap = new Function('document', 'localStorage', html.match(/<script>([\s\S]*?)<\/script>/)![1]);

beforeEach(() => {
  document.head.innerHTML = html.match(/<meta name="color-scheme"[^>]*>/)![0]
    + html.match(/<meta name="theme-color"[^>]*>/g)!.join('');
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.palette;
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.palette;
});

it.each(['light', 'dark'] as const)('HTML 启动脚本在应用加载前恢复 %s 主题', (theme) => {
  applyTheme(theme);
  delete document.documentElement.dataset.theme;
  document.querySelector('meta')!.content = 'light dark';
  bootstrap(document, localStorage);
  expect(document.documentElement.dataset.theme).toBe(theme);
  expect(document.querySelector('meta')!.content).toBe(theme);
  expect(themeColorMedia()).toEqual([['light', theme === 'light' ? 'all' : 'not all'], ['dark', theme === 'dark' ? 'all' : 'not all']]);
});

it('切回跟随系统时清除主题缓存及覆盖', () => {
  applyTheme('dark');
  applyTheme('system');
  bootstrap(document, localStorage);
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  expect(document.documentElement.dataset.theme).toBeUndefined();
  expect(document.querySelector('meta')!.content).toBe('light dark');
  expect(themeColorMedia()).toEqual([['light', '(prefers-color-scheme: light)'], ['dark', '(prefers-color-scheme: dark)']]);
});

it('本地缓存不可用时仍应用当前主题', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Blocked', 'SecurityError'); });
  applyTheme('dark');
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(document.querySelector('meta')!.content).toBe('dark');
});

it('HTML 启动脚本在应用加载前恢复色弱友好配色', () => {
  applyPalette('colorblind');
  delete document.documentElement.dataset.palette;
  bootstrap(document, localStorage);
  expect(document.documentElement.dataset.palette).toBe('colorblind');
});

it.each(['standard', undefined] as const)('切回标准配色（%s）时清除配色缓存及覆盖', (palette) => {
  applyPalette('colorblind');
  applyPalette(palette);
  bootstrap(document, localStorage);
  expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBeNull();
  expect(document.documentElement.dataset.palette).toBeUndefined();
});

it.each([['en', 'en'], ['zh', 'zh-CN']] as const)('HTML 启动脚本在应用加载前恢复界面语言 %s', (language, lang) => {
  applyLanguage(language);
  document.documentElement.lang = '';
  bootstrap(document, localStorage);
  expect(document.documentElement.lang).toBe(lang);
  expect(pageLanguage()).toBe(language);
});

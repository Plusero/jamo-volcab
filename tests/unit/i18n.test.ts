import { expect, it } from 'vitest';
import { detectLanguage, MESSAGES } from '../../src/i18n/messages';

it.each([
  [['zh-CN', 'en-US'], 'zh'],
  [['zh-TW'], 'zh'],
  [['en-GB', 'zh-CN'], 'en'],
  [['nl-NL', 'en-US'], 'en'],
  [['nl-NL'], 'en'],
  [[], 'zh'],
] as const)('按浏览器语言偏好 %j 选择默认语言 %s', (languages, expected) => {
  expect(detectLanguage(languages)).toBe(expected);
});

it('英文文案不残留中文（双语的语言标题除外）', () => {
  const strings: string[] = [];
  const walk = (v: unknown, path: string) => {
    if (typeof v === 'string') strings.push(`${path}: ${v}`);
    else if (typeof v === 'function') strings.push(`${path}: ${String((v as (...a: unknown[]) => unknown)('x', 'y', ['z'], 'w'))}`);
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (path !== 'topics') walk(x, path ? `${path}.${k}` : k);
  };
  walk(MESSAGES.en, '');
  expect(strings.filter((s) => /[一-鿿]/.test(s) && !s.startsWith('settings.language:'))).toEqual([]);
});

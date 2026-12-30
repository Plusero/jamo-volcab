// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useApp, type AppState } from '../../src/app/AppContext';
import { DEFAULT_SETTINGS } from '../../src/application/settings';
import { indexVocab } from '../../src/application/vocab';
import { StudySettings } from '../../src/features/settings/StudySettings';
import { MESSAGES } from '../../src/i18n/messages';

// 默认中文界面；个别测试再用 mockReturnValue 提供 db、settings 等。
vi.mock('../../src/app/AppContext', async () => {
  const { MESSAGES } = await import('../../src/i18n/messages');
  return { useApp: vi.fn(() => ({ t: MESSAGES.zh, vocab: { language: 'zh' } })) };
});
const updateSettings = vi.fn();
const vocab = indexVocab({
  version: 'test', senses: [],
  lexemes: [1133, 2134, 4290, 8218, 13564].map((rank) => ({
    id: `${rank}`, lemma: `${rank}`, pos: 'noun', textbookFrequencyRank: rank,
    cefr: { first_occurrence_level: 'A2', suggested_level: null, final_level: 'A2', review_status: 'reliable', raw: [] },
  })),
});

beforeEach(() => {
  updateSettings.mockReset();
  vi.mocked(useApp).mockReturnValue({ t: MESSAGES.zh, vocab, settings: DEFAULT_SETTINGS, updateSettings } as unknown as AppState);
});
afterEach(cleanup);

it('离开时区输入框后才报告错误，并将错误与输入框关联', () => {
  render(<StudySettings />);
  const field = screen.getByRole('textbox', { name: '时区' });
  fireEvent.change(field, { target: { value: 'Europe/' } });
  expect(field).toHaveAttribute('aria-invalid', 'false');
  expect(screen.queryByText(/无效时区/)).not.toBeInTheDocument();
  expect(updateSettings).not.toHaveBeenCalled();

  fireEvent.blur(field);
  const error = screen.getByText(/无效时区/);
  expect(field).toHaveAttribute('aria-invalid', 'true');
  expect(field).toHaveAttribute('aria-describedby', error.id);
  expect(error).toHaveAttribute('aria-live', 'polite');
  expect(updateSettings).not.toHaveBeenCalled();

  fireEvent.change(field, { target: { value: 'UTC' } });
  expect(field).toHaveAttribute('aria-invalid', 'false');
  expect(field).not.toHaveAttribute('aria-describedby');
  expect(updateSettings).not.toHaveBeenCalled();
  fireEvent.blur(field);
  expect(updateSettings).toHaveBeenCalledExactlyOnceWith({ timeZone: 'UTC' });
});

it('保存有效时区前移除两侧空格，不保存未改变的值', () => {
  render(<StudySettings />);
  const field = screen.getByRole('textbox', { name: '时区' });
  fireEvent.blur(field);
  expect(updateSettings).not.toHaveBeenCalled();
  fireEvent.change(field, { target: { value: ' Europe/Paris ' } });
  fireEvent.blur(field);
  expect(field).toHaveValue('Europe/Paris');
  expect(updateSettings).toHaveBeenCalledExactlyOnceWith({ timeZone: 'Europe/Paris' });
});

it('起始等级默认 A0，可选到 C1，选择后立即保存', () => {
  render(<StudySettings />);
  const field = screen.getByRole('combobox', { name: '起始等级' });
  expect(field).toHaveValue('A0');
  expect([...field.querySelectorAll('option')].map((o) => o.value)).toEqual(['A0', 'A1', 'A2', 'B1', 'B2', 'C1']);
  expect(screen.getByRole('option', { name: 'A2 · 词频 2,100–8,200' })).toHaveValue('A2');
  expect(screen.getByRole('option', { name: 'B1' })).toHaveValue('B1'); // 没有词频数据时只显示等级
  fireEvent.change(field, { target: { value: 'B1' } });
  expect(updateSettings).toHaveBeenCalledExactlyOnceWith({ startLevel: 'B1' });
});

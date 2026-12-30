// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useApp, type AppState } from '../../src/app/AppContext';
import { loadSettings } from '../../src/application/settings';
import { rate } from '../../src/application/study';
import type { AppDb } from '../../src/data/db';
import { TodayPage } from '../../src/features/today/TodayPage';
import { MESSAGES } from '../../src/i18n/messages';
import { DAY, newDb, SENSES, T0 } from './helpers';

vi.mock('../../src/app/AppContext', () => ({ useApp: vi.fn() }));

let db: AppDb;
beforeEach(async () => {
  vi.spyOn(Date, 'now').mockReturnValue(T0);
  db = await newDb({ newLimit: 3 });
  vi.mocked(useApp).mockReturnValue({
    t: MESSAGES.zh, db, vocab: { version: 'test', senseOrder: SENSES, lexemeById: new Map() }, settings: await loadSettings(db), updateSettings: vi.fn(),
  } as unknown as AppState);
});

afterEach(async () => {
  cleanup();
  await db.delete();
  vi.restoreAllMocks();
});

function setVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  fireEvent(document, new Event('visibilitychange'));
}

it('应用从后台恢复时已是新的学习日，今日概况随之更新', async () => {
  await rate(db, 's-0', 'Good', T0);
  render(<MemoryRouter><TodayPage /></MemoryRouter>);
  const overview = await screen.findByRole('region', { name: '今日概况' });
  expect(overview).toHaveTextContent('1今日已复习');

  vi.mocked(Date.now).mockReturnValue(T0 + DAY);
  setVisibility('hidden');
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(overview).toHaveTextContent('1今日已复习'); // 进入后台时不必刷新

  setVisibility('visible');
  await waitFor(() => expect(overview).toHaveTextContent('0今日已复习'));
});

it('还没开始学时可以选起始等级，开始后不再显示', async () => {
  const { unmount } = render(<MemoryRouter><TodayPage /></MemoryRouter>);
  const select = await screen.findByRole('combobox', { name: /从哪个等级开始/ });
  expect(select).toHaveValue('A0');
  fireEvent.change(select, { target: { value: 'A2' } });
  expect(vi.mocked(useApp)().updateSettings).toHaveBeenCalledExactlyOnceWith({ startLevel: 'A2' });
  unmount();

  await rate(db, 's-0', 'Good', T0);
  render(<MemoryRouter><TodayPage /></MemoryRouter>);
  await screen.findByRole('region', { name: '今日概况' });
  expect(screen.queryByRole('combobox')).toBeNull();
});

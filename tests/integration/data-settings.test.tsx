// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useApp, type AppState } from '../../src/app/AppContext';
import { loadSettings, saveSettings } from '../../src/application/settings';
import type { AppDb } from '../../src/data/db';
import { DataSettings } from '../../src/features/settings/DataSettings';
import { MESSAGES } from '../../src/i18n/messages';
import { newDb, T0 } from './helpers';

vi.mock('../../src/app/AppContext', () => ({ useApp: vi.fn() }));

let db: AppDb;
const updateSettings = vi.fn(async (patch: Parameters<AppState['updateSettings']>[0]) => { await saveSettings(db, patch); });

beforeEach(async () => {
  vi.spyOn(Date, 'now').mockReturnValue(T0);
  db = await newDb();
  vi.mocked(useApp).mockReturnValue({ t: MESSAGES.zh, db, settings: await loadSettings(db), updateSettings } as unknown as AppState);
});

afterEach(async () => {
  cleanup();
  await db.delete();
  updateSettings.mockClear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function stubShare(share: () => Promise<void>) {
  const spy = vi.fn(share);
  vi.stubGlobal('navigator', { maxTouchPoints: 5, canShare: () => true, share: spy });
  return spy;
}

const lastExport = async () => (await loadSettings(db)).lastExportAtMs;

it('在分享面板里取消导出，不算备份过', async () => {
  const share = stubShare(() => Promise.reject(new DOMException('cancel', 'AbortError')));
  render(<DataSettings />);
  fireEvent.click(screen.getByRole('button', { name: '导出备份' }));
  await waitFor(() => expect(share).toHaveBeenCalledOnce());
  await new Promise((resolve) => setTimeout(resolve, 20)); // 等取消后的处理跑完
  expect(updateSettings).not.toHaveBeenCalled();
  expect(await lastExport()).toBeNull();
});

it('分享成功后记录导出时间', async () => {
  stubShare(() => Promise.resolve());
  render(<DataSettings />);
  fireEvent.click(screen.getByRole('button', { name: '导出备份' }));
  await waitFor(async () => expect(await lastExport()).toBe(T0));
});

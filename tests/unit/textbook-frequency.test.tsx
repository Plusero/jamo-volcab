// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { TextbookFrequency } from '../../src/features/shared/TextbookFrequency';

// 默认中文界面；个别测试再用 mockReturnValue 提供 db、settings 等。
vi.mock('../../src/app/AppContext', async () => {
  const { MESSAGES } = await import('../../src/i18n/messages');
  return { useApp: vi.fn(() => ({ t: MESSAGES.zh, vocab: { language: 'zh' } })) };
});

afterEach(cleanup);

it('显示教材词频排名和计算口径', () => {
  render(<TextbookFrequency rank={1234} />);
  expect(screen.getByText('教材词频排名：第 1,234 名')).toHaveAttribute('title', expect.stringContaining('SFI@TOTAL'));
});

it('未匹配到来源时显示暂无', () => {
  render(<TextbookFrequency />);
  expect(screen.getByText('教材词频排名：暂无')).toBeVisible();
});

// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useApp } from '../../src/app/AppContext';
import { loadSettings } from '../../src/application/settings';
import { rate, setSuspended } from '../../src/application/study';
import { indexVocab } from '../../src/application/vocab';
import type { AppDb } from '../../src/data/db';
import { getScheduler } from '../../src/domain/scheduler';
import { StudyPage } from '../../src/features/study/StudyPage';
import { DAY, newDb, T0 } from './helpers';
import { MESSAGES } from '../../src/i18n/messages';

// 默认中文界面；个别测试再用 mockReturnValue 提供 db、settings 等。
vi.mock('../../src/app/AppContext', async () => {
  const { MESSAGES } = await import('../../src/i18n/messages');
  return { useApp: vi.fn(() => ({ t: MESSAGES.zh, vocab: { language: 'zh' } })) };
});

const words = ['huilen', 'stem', 'stil'];
const vocab = indexVocab({
  version: 'test',
  lexemes: words.map((word) => ({ id: word, lemma: word, pos: 'noun' })),
  senses: words.map((word) => ({
    id: `${word}-1`, lexemeId: word, zh: `${word} 的释义`,
    examples: [{ nl: `Een voorbeeld met ${word}.`, zh: `${word} 的例句译文` }],
    topics: [], level: 'A1', review: 'reviewed',
  })),
});

let db: AppDb;
beforeEach(async () => {
  vi.spyOn(Date, 'now').mockReturnValue(T0);
  db = await newDb({ newLimit: 3 });
  vi.mocked(useApp).mockReturnValue({ t: MESSAGES.zh, db, vocab, settings: await loadSettings(db), updateSettings: vi.fn() });
});

afterEach(async () => {
  cleanup();
  await db.delete();
  vi.restoreAllMocks();
});

function expectProgress(reviewLeft: number, newLeft: number, answered: number, newLearned = 0, reviewsCompleted = 0) {
  const region = screen.getByRole('region', { name: '今日学习进度' });
  expect(region).toHaveAttribute('title', `今日已作答 ${answered} 次`);
  const progress = within(region);
  expect(progress.getAllByRole('progressbar')).toHaveLength(2);
  for (const { label, completed, remaining } of [
    { label: '新词', completed: newLearned, remaining: newLeft },
    { label: '复习', completed: reviewsCompleted, remaining: reviewLeft },
  ]) {
    const group = within(progress.getByRole('group', { name: label }));
    const total = completed + remaining;
    const percent = total === 0 ? 100 : Math.floor(completed / total * 100);
    const bar = group.getByRole('progressbar', { name: `${label}进度` });
    expect(bar).toHaveAttribute('value', String(total === 0 ? 1 : completed));
    expect(bar).toHaveAttribute('max', String(total || 1));
    expect(bar).toHaveAttribute('aria-valuetext', `已完成 ${completed} / ${total} 个，剩余 ${remaining} 个，${percent}%`);
    expect(group.getByText(`${percent}%`)).toBeVisible();
    expect(group.getByText(`剩余 ${remaining}`, { exact: false })).toBeVisible();
  }
}

it('恢复已完成词数且重复评分只计一次，全部完成达到 100%，撤销后回退', async () => {
  await rate(db, 'huilen-1', 'Again', T0 - 2 * 60_000);
  await rate(db, 'huilen-1', 'Easy', T0);
  vi.mocked(useApp).mockReturnValue({
    t: MESSAGES.zh,
    db, vocab, settings: { ...await loadSettings(db), easyButton: true }, updateSettings: vi.fn(),
  });
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByText('stem');
  expectProgress(0, 2, 2, 1, 1);

  for (let index = 1; index < words.length; index++) {
    fireEvent.click(screen.getByRole('button', { name: '显示答案' }));
    fireEvent.click(screen.getByRole('button', { name: '轻松' }));
    if (index + 1 < words.length) await screen.findByText(words[index + 1]);
    else await screen.findByRole('heading', { name: '本轮完成' });
    await waitFor(() => expect(screen.getByRole('button', { name: '撤销' })).toBeEnabled());
    expectProgress(0, 2 - index, index + 2, index + 1, 1);
  }

  fireEvent.click(screen.getByRole('button', { name: '撤销' }));
  await screen.findByText('stil 的释义');
  expectProgress(0, 1, 3, 2, 1);
});

it('没有待学词时显示已完成的进度条', async () => {
  for (const word of words) await setSuspended(db, `${word}-1`, true, T0);
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByRole('heading', { name: '本轮完成' });
  expectProgress(0, 0, 0);
  expect(screen.queryByRole('button', { name: /提前练习/ })).not.toBeInTheDocument();
});

it('提前练习只放行本轮待练卡，按实际时间评分，每张只练一次并支持撤销', async () => {
  await rate(db, 'huilen-1', 'Again', T0);
  await rate(db, 'stem-1', 'Again', T0);
  await rate(db, 'stil-1', 'Good', T0);
  const before = await db.cards.toArray();
  const first = (await db.cards.get('huilen-1'))!;
  const second = await db.cards.get('stem-1');
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: '提前练习这 2 张' }));
  await screen.findByText('huilen');
  await waitFor(() => expect(screen.getByRole('button', { name: '跳过' })).toBeEnabled());
  expect(await db.cards.toArray()).toEqual(before);
  expect(await db.reviewLogs.count()).toBe(3);

  const answeredAt = T0 + 20_000;
  expect(answeredAt).toBeLessThan(first.dueAtMs);
  vi.mocked(Date.now).mockReturnValue(answeredAt);
  for (const word of ['stem', null]) {
    fireEvent.click(screen.getByRole('button', { name: '显示答案' }));
    fireEvent.click(screen.getByRole('button', { name: '忘记' }));
    if (word) await screen.findByText(word);
    else await screen.findByRole('heading', { name: '本轮完成' });
    await waitFor(() => expect(screen.getByRole('button', { name: '撤销' })).toBeEnabled());
  }
  const expected = (await getScheduler()).review(first.fsrs, 'Again', answeredAt);
  expect(await db.cards.get('huilen-1')).toEqual({ ...first, ...expected });
  expect((await db.reviewLogs.orderBy('id').last())?.reviewedAtMs).toBe(answeredAt);
  expectProgress(2, 0, 5, 3);
  expect(screen.getByRole('button', { name: '提前练习这 2 张' })).toBeVisible();

  fireEvent.click(screen.getByRole('button', { name: '撤销' }));
  await screen.findByText('stem 的释义');
  expect(await db.cards.get('stem-1')).toEqual(second);
  expectProgress(2, 0, 4, 3);
});

it('提前练习支持跳过和暂停，下一轮可主动重练跳过的卡', async () => {
  for (const word of words) await rate(db, `${word}-1`, 'Again', T0);
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: '提前练习这 3 张' }));
  await screen.findByText('huilen');
  await waitFor(() => expect(screen.getByRole('button', { name: '跳过' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: '跳过' }));
  await screen.findByText('stem');
  await waitFor(() => expect(screen.getByRole('button', { name: '暂停' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: '暂停' }));
  await screen.findByText('stil');
  await waitFor(() => expect(screen.getByRole('button', { name: '跳过' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: '跳过' }));
  await screen.findByRole('heading', { name: '本轮完成' });
  await waitFor(() => expect(screen.getByRole('button', { name: '提前练习这 2 张' })).toBeEnabled());
  expect((await db.cards.get('stem-1'))?.suspended).toBe(true);
  expect(await db.reviewLogs.count()).toBe(3);
  fireEvent.click(screen.getByRole('button', { name: '提前练习这 2 张' }));
  await screen.findByText('huilen');
  expectProgress(2, 0, 3, 3);
});

it('评分后更新今日进度，包含稍后复习；本轮完成和撤销时仍显示正确数量', async () => {
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByText(words[0]);
  expectProgress(0, 3, 0);

  for (let index = 0; index < words.length; index++) {
    fireEvent.click(screen.getByRole('button', { name: '显示答案' }));
    fireEvent.click(screen.getByRole('button', { name: '忘记' }));
    if (index + 1 < words.length) await screen.findByText(words[index + 1]);
    else await screen.findByRole('heading', { name: '本轮完成' });
    await waitFor(() => expect(screen.getByRole('button', { name: '撤销' })).toBeEnabled());
    expectProgress(index + 1, 2 - index, index + 1, index + 1);
    expect(screen.getByText(`（稍后 ${index + 1}）`)).toBeVisible();
  }

  fireEvent.click(screen.getByRole('button', { name: '撤销' }));
  await screen.findByText('stil 的释义');
  expectProgress(2, 1, 2, 2);
});

it('复习旧词只推进复习条，新词初次学习只推进新词条，并将稍后再练计入复习', async () => {
  await rate(db, 'huilen-1', 'Good', T0 - 30 * DAY);
  vi.mocked(useApp).mockReturnValue({
    t: MESSAGES.zh,
    db, vocab, settings: { ...await loadSettings(db), easyButton: true }, updateSettings: vi.fn(),
  });
  const page = render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByText('huilen');
  expectProgress(1, 2, 0);

  fireEvent.click(screen.getByRole('button', { name: '显示答案' }));
  fireEvent.click(screen.getByRole('button', { name: '轻松' }));
  await screen.findByText('stem');
  await waitFor(() => expect(screen.getByRole('button', { name: '跳过' })).toBeEnabled());
  expectProgress(0, 2, 1, 0, 1);

  fireEvent.click(screen.getByRole('button', { name: '显示答案' }));
  fireEvent.click(screen.getByRole('button', { name: '忘记' }));
  await screen.findByText('stil');
  await waitFor(() => expect(screen.getByRole('button', { name: '撤销' })).toBeEnabled());
  expectProgress(1, 1, 2, 1, 1);

  page.unmount();
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByText('stil');
  expectProgress(1, 1, 2, 1, 1);
});

it('从数据库恢复今日进度，暂停到期词后减少剩余复习数', async () => {
  await rate(db, 'huilen-1', 'Good', T0 - 30 * DAY);
  const page = render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByText('huilen');
  expectProgress(1, 2, 0);

  fireEvent.click(screen.getByRole('button', { name: '暂停' }));
  await screen.findByText('stem');
  expectProgress(0, 2, 0);

  page.unmount();
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByText('stem');
  expectProgress(0, 2, 0);
});

it('跳过不扣减今日剩余数量，本轮结束时仍保留未学的新词数', async () => {
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByText(words[0]);
  for (let index = 0; index < words.length; index++) {
    fireEvent.click(screen.getByRole('button', { name: '跳过' }));
    if (index + 1 < words.length) {
      await screen.findByText(words[index + 1]);
      await waitFor(() => expect(screen.getByRole('button', { name: '跳过' })).toBeEnabled());
    } else {
      await screen.findByRole('heading', { name: '本轮完成' });
    }
    expectProgress(0, 3, 0);
  }
});

it.each(['鼠标', '键盘'] as const)('%s 连续揭晓和评分后只保留当前词卡，撤销也不残留旧卡', async (input) => {
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByText(words[0]);

  for (let index = 0; index < 2; index++) {
    if (input === '键盘') fireEvent.keyDown(document.body, { key: ' ' });
    else fireEvent.click(screen.getByRole('button', { name: '显示答案' }));
    expect(screen.getByText(`${words[index]} 的释义`)).toBeVisible();

    if (input === '键盘') fireEvent.keyDown(document.body, { key: '3' });
    else fireEvent.click(screen.getByRole('button', { name: '认识' }));
    await screen.findByText(words[index + 1]);
    await waitFor(() => expect(screen.getByRole('button', { name: '跳过' })).toBeEnabled());

    for (const previous of words.slice(0, index + 1)) {
      expect(screen.queryByText(previous)).not.toBeInTheDocument();
      expect(screen.queryByText(`Een voorbeeld met ${previous}.`)).not.toBeInTheDocument();
      expect(screen.queryByText(`${previous} 的例句译文`)).not.toBeInTheDocument();
    }
    expect(screen.getAllByRole('list', { name: '语境例句' })).toHaveLength(1);
    expect(screen.queryByRole('region', { name: '答案' })).not.toBeInTheDocument();
    expect(screen.queryByText(`${words[index + 1]} 的例句译文`)).not.toBeInTheDocument();
  }
  expect(await db.reviewLogs.count()).toBe(2);

  fireEvent.click(screen.getByRole('button', { name: '撤销' }));
  await screen.findByText('stem 的释义');
  expect(screen.getAllByText('stem')).toHaveLength(1);
  expect(screen.queryByText('huilen')).not.toBeInTheDocument();
  expect(screen.queryByText('stil')).not.toBeInTheDocument();
  expect(screen.getAllByRole('list', { name: '语境例句' })).toHaveLength(1);
  expect(await db.reviewLogs.count()).toBe(1);
});

it('揭晓、关闭提示、评分和撤销后将焦点交给当前内容', async () => {
  localStorage.removeItem('ratingGuideSeen');
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  const heading = await screen.findByRole('heading', { level: 1, name: 'huilen' });
  expect(heading).toHaveFocus();

  const reveal = screen.getByRole('button', { name: '显示答案' });
  reveal.focus();
  fireEvent.click(reveal);
  expect(screen.getByRole('region', { name: '答案' })).toHaveFocus();

  const close = screen.getByRole('button', { name: '关闭提示' });
  close.focus();
  fireEvent.click(close);
  expect(screen.getByRole('button', { name: '忘记' })).toHaveFocus();

  const good = screen.getByRole('button', { name: '认识' });
  good.focus();
  fireEvent.click(good);
  expect(await screen.findByRole('heading', { name: 'stem' })).toHaveFocus();
  await waitFor(() => expect(screen.getByRole('button', { name: '撤销' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: '撤销' }));
  await screen.findByText('huilen 的释义');
  expect(screen.getByRole('region', { name: '答案' })).toHaveFocus();

  for (const next of ['stem', 'stil', '本轮完成']) {
    await waitFor(() => expect(screen.getByRole('button', { name: '跳过' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: '跳过' }));
    expect(await screen.findByRole('heading', { name: next })).toHaveFocus();
  }
  localStorage.removeItem('ratingGuideSeen');
});

it('英文界面显示英文按钮、英文释义和例句译文，查词链接翻译成英文', async () => {
  const englishVocab = indexVocab({
    version: 'test',
    lexemes: words.map((word) => ({ id: word, lemma: word, pos: 'noun' })),
    senses: words.map((word) => ({
      id: `${word}-1`, lexemeId: word, zh: `${word} 的释义`,
      examples: [{ nl: `Een voorbeeld met ${word}.`, zh: `${word} 的例句译文` }],
      topics: [], level: 'A1', review: 'reviewed',
    })),
  }, {
    version: 'test', language: 'en',
    senses: Object.fromEntries(words.map((word) => [`${word}-1`, { gloss: `meaning of ${word}`, examples: [`An example with ${word}.`] }])),
  });
  vi.mocked(useApp).mockReturnValue({
    t: MESSAGES.en, db, vocab: englishVocab, settings: { ...await loadSettings(db), language: 'en' }, updateSettings: vi.fn(),
  });
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByRole('heading', { name: 'huilen' });
  expect(screen.getByRole('region', { name: 'Today’s progress' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: /Show answer/ }));
  expect(await screen.findByText('meaning of huilen')).toBeVisible();
  expect(screen.getByText('An example with huilen.')).toBeVisible();
  expect(screen.queryByText('huilen 的释义')).not.toBeInTheDocument();
  for (const name of ['Forgot', 'Hard', 'Good']) expect(screen.getByRole('button', { name })).toBeVisible();
  expect(new URL(screen.getByRole('link', { name: 'DeepL: word' }).getAttribute('href')!).hash).toBe('#nl/en/huilen');
  expect(screen.queryByRole('link', { name: 'Ask 豆包' })).not.toBeInTheDocument();
  localStorage.removeItem('ratingGuideSeen');
});

it('新词可标为已掌握并直接换下一个词，撤销先还原它，再还原更早的评分', async () => {
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByRole('heading', { name: 'huilen' });
  fireEvent.click(screen.getByRole('button', { name: /显示答案/ }));
  fireEvent.click(screen.getByRole('button', { name: /认识/ }));
  await screen.findByRole('heading', { name: 'stem' });

  fireEvent.click(screen.getByRole('button', { name: '已掌握' }));
  await screen.findByRole('heading', { name: 'stil' });
  expect(await db.cards.get('stem-1')).toMatchObject({ known: true, suspended: true });
  expect(await db.reviewLogs.count()).toBe(1);

  await waitFor(() => expect(screen.getByRole('button', { name: '撤销' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: '撤销' }));
  await screen.findByRole('heading', { name: 'stem' });
  expect(await db.cards.get('stem-1')).toBeUndefined();
  expect(await db.reviewLogs.count()).toBe(1);

  await waitFor(() => expect(screen.getByRole('button', { name: '撤销' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: '撤销' }));
  await screen.findByRole('heading', { name: 'huilen' });
  expect(await db.cards.count()).toBe(0);
});

it('复习旧词时不显示「已掌握」', async () => {
  await rate(db, 'huilen-1', 'Good', T0 - 30 * DAY);
  render(<MemoryRouter><StudyPage /></MemoryRouter>);
  await screen.findByRole('heading', { name: 'huilen' });
  expect(screen.queryByRole('button', { name: '已掌握' })).toBeNull();
});

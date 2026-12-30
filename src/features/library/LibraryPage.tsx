import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { searchSenses } from '../../application/vocab';
import { CEFR_LEVELS, type Card } from '../../domain/types';
import { posLabel, topicLabel } from '../shared/word';
import { TextbookFrequency } from '../shared/TextbookFrequency';
import { CefrBadge } from '../shared/CefrBadge';
import styles from './LibraryPage.module.css';
import { useAsync } from '../../app/useAsync';

const PAGE_SIZE = 50;
type StateFilter = 'all' | 'new' | 'learning' | 'known' | 'suspended';
const STATE_OPTIONS: StateFilter[] = ['all', 'new', 'learning', 'known', 'suspended'];

function stateOf(card: Card | undefined): Exclude<StateFilter, 'all'> {
  if (!card) return 'new';
  if (card.known) return 'known';
  return card.suspended ? 'suspended' : 'learning';
}

export function LibraryPage() {
  const { db, vocab, t } = useApp();
  const [q, setQ] = useState('');
  const [pos, setPos] = useState('');
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('');
  const [state, setState] = useState<StateFilter>('all');
  const [page, setPage] = useState(0);

  const loadCards = useCallback(async () => new Map((await db.cards.toArray()).map((c) => [c.senseId, c])), [db]);
  const [cards] = useAsync(loadCards);

  const started = useMemo(() => cards && [...cards.values()].filter((c) => !c.known).length, [cards]);

  const { posList, topicList } = useMemo(() => {
    const posSet = new Set<string>();
    const topicSet = new Set<string>();
    for (const l of vocab.lexemeById.values()) posSet.add(l.pos);
    for (const s of vocab.senseById.values()) s.topics.forEach((t) => topicSet.add(t));
    const byLabel = (label: (x: string) => string) => (a: string, b: string) => label(a).localeCompare(label(b), t.locale);
    return {
      posList: [...posSet].sort(byLabel((p) => posLabel(p, t))),
      topicList: [...topicSet].sort(byLabel((x) => topicLabel(x, t))),
    };
  }, [vocab, t]);

  const rows = useMemo(() => {
    if (!cards) return [];
    const all = searchSenses(vocab, { q, pos: pos || undefined, topic: topic || undefined, level: level || undefined }, 0, Infinity).rows;
    return state === 'all' ? all : all.filter((r) => stateOf(cards.get(r.sense.id)) === state);
  }, [vocab, cards, q, pos, topic, level, state]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const visible = rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  // 筛选变化时回到第一页
  const reset = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(0); };

  return (
    <div>
      <div className={styles.header}>
        <h1>{t.library.title}</h1>
        <div className="muted">{t.library.summary(vocab.senseOrder.length, started ?? '…')}</div>
      </div>

      <search className={styles.filters} aria-label={t.library.filters}>
        <label>
          {t.library.search}
          <input
            type="search" placeholder={t.library.searchPlaceholder}
            value={q} onChange={(e) => reset(setQ)(e.target.value)}
          />
        </label>
        <div className={styles.selects}>
          <label>
            {t.library.level}
            <select value={level} onChange={(e) => reset(setLevel)(e.target.value)}>
              <option value="">{t.library.allLevels}</option>
              {CEFR_LEVELS.map((l) => <option key={l} value={l}>CEFR {l}</option>)}
            </select>
          </label>
          <label>
            {t.library.pos}
            <select value={pos} onChange={(e) => reset(setPos)(e.target.value)}>
              <option value="">{t.library.allPos}</option>
              {posList.map((p) => <option key={p} value={p}>{posLabel(p, t)}</option>)}
            </select>
          </label>
          <label>
            {t.library.topic}
            <select value={topic} onChange={(e) => reset(setTopic)(e.target.value)}>
              <option value="">{t.library.allTopics}</option>
              {topicList.map((x) => <option key={x} value={x}>{topicLabel(x, t)}</option>)}
            </select>
          </label>
          <label>
            {t.library.state}
            <select value={state} onChange={(e) => reset(setState)(e.target.value as StateFilter)}>
              {STATE_OPTIONS.map((v) => <option key={v} value={v}>{t.library.states[v]}</option>)}
            </select>
          </label>
        </div>
      </search>

      <ul className={styles.list}>
        {visible.map(({ sense, lexeme }) => {
          const st = stateOf(cards?.get(sense.id));
          return (
            <li key={sense.id}>
              <Link to={`/word/${sense.id}`} className={styles.item}>
                <div className={styles.main}>
                  <div className={styles.lemma} lang="nl">{lexeme.article ? `${lexeme.article} ` : ''}{lexeme.lemma}</div>
                  <div className={styles.zh}>{vocab.gloss(sense)}</div>
                  <CefrBadge assessment={lexeme.cefr} />
                  <div className={styles.frequency}><TextbookFrequency rank={lexeme.textbookFrequencyRank} /></div>
                </div>
                <span className={`${styles.badge} ${styles[st]}`}>{t.library.states[st]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {cards && rows.length === 0 && <p className="muted">{t.library.empty}</p>}

      <div className={styles.pager}>
        <button className="btn" disabled={current === 0} onClick={() => setPage(current - 1)}>{t.library.prev}</button>
        <span className="muted">{t.library.pageInfo(rows.length, current + 1, pageCount)}</span>
        <button className="btn" disabled={current >= pageCount - 1} onClick={() => setPage(current + 1)}>{t.library.next}</button>
      </div>
    </div>
  );
}

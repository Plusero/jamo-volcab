import { useCallback, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { getNote, updateNote } from '../../application/notes';
import { setSuspended } from '../../application/study';
import { formatDateTime } from '../shared/word';
import { useAsync } from '../../app/useAsync';
import styles from './WordDetailPage.module.css';

/** 学习状态、暂停/恢复、备注和收藏。 */
export function LearningPanel({ senseId }: { senseId: string }) {
  const { db, t } = useApp();
  const load = useCallback(async () => ({
    card: await db.cards.get(senseId),
    reviews: await db.reviewLogs.where('senseId').equals(senseId).count(),
    note: await getNote(db, senseId),
  }), [db, senseId]);
  const [data, reload] = useAsync(load);
  const [draft, setDraft] = useState<string | null>(null);
  if (!data) return null;
  const { card, reviews, note } = data;

  return (
    <section className="card">
      <h2>{t.detail.learning}</h2>
      <div>
        {card?.known ? t.detail.known : card
          ? <>{t.detail.nextReview(formatDateTime(card.dueAtMs, t.locale))}{card.suspended && t.detail.suspended}</>
          : t.detail.notStarted}
      </div>
      <div className="muted">{t.detail.reviewCount(reviews)}</div>
      <div className="row" style={{ margin: '8px 0' }}>
        <button
          className="btn"
          onClick={async () => { await setSuspended(db, senseId, !card?.suspended, Date.now()); reload(); }}
        >
          {card?.known ? t.detail.learnAnyway : card?.suspended ? t.detail.resume : t.detail.suspend}
        </button>
        <button
          className="btn"
          aria-pressed={note.starred}
          onClick={async () => { await updateNote(db, senseId, { starred: !note.starred }); reload(); }}
        >
          {note.starred ? t.detail.starred : t.detail.star}
        </button>
      </div>
      <textarea
        className={styles.note}
        aria-label={t.common.note}
        placeholder={t.common.note}
        value={draft ?? note.text}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={async () => {
          if (draft === null || draft === note.text) return;
          await updateNote(db, senseId, { text: draft });
          setDraft(null);
          reload();
        }}
      />
    </section>
  );
}

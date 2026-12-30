import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { getToday, markKnown, rate, setSuspended, undoLast } from '../../application/study';
import { newWordOrder } from '../../application/vocab';
import type { Rating } from '../../domain/types';
import { useDutchVoice } from '../../platform/speech';
import { ratingForKey } from './display';
import { RatingBar } from './RatingBar';
import { WordBack } from './WordBack';
import { WordFront } from './WordFront';
import styles from './StudyPage.module.css';

type View = {
  current: { senseId: string; isNew: boolean } | null;
  revealed: boolean;
  skipped: Set<string>;
  reviewLeft: number;
  newLeft: number;
  reviewedToday: number;
  newLearned: number;
  reviewsCompleted: number;
  laterToday: number;
  nextLaterAtMs: number | null;
};

/** 可以撤销的一步：评分（撤销最后一条日志），或把新词标为「已掌握」。 */
type Step = { kind: 'rate' } | { kind: 'known'; senseId: string };

export function StudyPage() {
  const { db, vocab, settings, t } = useApp();
  const voice = useDutchVoice(settings.speechVoiceURI);
  const [view, setView] = useState<View | null>(null);
  const [busy, setBusy] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]); // 本页面会话里还可以撤销的操作，最近的在最后
  const newWords = useMemo(() => newWordOrder(vocab, settings.startLevel), [vocab, settings.startLevel]);
  const busyRef = useRef(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLElement>(null);
  const earlyPracticeIds = useRef(new Set<string>());
  const [, setCrash] = useState();

  /** 重新计算今日队列并选出下一张；`showSenseId` 用于撤销后重新展示那张卡。 */
  async function refresh(skipped: Set<string>, showSenseId?: string, practiceEarly = false) {
    const { queue, reviewedToday, newIntroduced, reviewsCompletedToday } = await getToday(db, newWords, Date.now());
    if (practiceEarly) {
      earlyPracticeIds.current = new Set(queue.laterSenseIds);
      skipped = new Set([...skipped].filter((id) => !earlyPracticeIds.current.has(id)));
    }
    const ids = [
      ...queue.due.map((c) => c.senseId),
      ...queue.laterSenseIds.filter((id) => earlyPracticeIds.current.has(id)),
      ...queue.newSenseIds,
    ];
    const senseId = showSenseId ?? ids.find((id) => !skipped.has(id));
    setView({
      current: senseId === undefined ? null : { senseId, isNew: queue.newSenseIds.includes(senseId) },
      revealed: showSenseId !== undefined,
      skipped,
      reviewLeft: queue.due.length + queue.laterToday,
      newLeft: queue.newSenseIds.length,
      reviewedToday,
      newLearned: newIntroduced,
      reviewsCompleted: reviewsCompletedToday,
      laterToday: queue.laterToday,
      nextLaterAtMs: queue.nextLaterAtMs,
    });
  }

  /** 事件处理里的异步操作：出错交给 ErrorBoundary；执行期间忽略重复触发。 */
  function run(action: () => Promise<void>) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    action()
      .catch((e: unknown) => setCrash(() => { throw e; }))
      .finally(() => { busyRef.current = false; setBusy(false); });
  }

  useEffect(() => {
    refresh(new Set()).catch((e: unknown) => setCrash(() => { throw e; }));
  }, []);

  const current = view?.current ?? null;
  const revealed = view?.revealed;
  useEffect(() => {
    const target = revealed ? answerRef.current : pageRef.current?.querySelector('h1');
    target?.focus();
  }, [current?.senseId, revealed]);

  const reveal = () => setView((v) => v && { ...v, revealed: true });
  const onRate = (rating: Rating) => run(async () => {
    await rate(db, current!.senseId, rating, Date.now());
    // 提前练习每张卡一遍；评分后再次进入等待的卡，需要主动开启下一轮。
    earlyPracticeIds.current.delete(current!.senseId);
    setSteps((s) => [...s, { kind: 'rate' }]);
    await refresh(view!.skipped);
  });
  const onUndo = () => run(async () => {
    const step = steps.at(-1)!;
    if (step.kind === 'known') await setSuspended(db, step.senseId, false, Date.now());
    const senseId = step.kind === 'known' ? step.senseId : await undoLast(db);
    setSteps((s) => s.slice(0, -1));
    const skipped = new Set(view!.skipped);
    skipped.delete(senseId);
    await refresh(skipped, senseId);
  });
  const onKnown = () => run(async () => {
    const { senseId } = current!;
    await markKnown(db, senseId, Date.now());
    setSteps((s) => [...s, { kind: 'known', senseId }]);
    await refresh(view!.skipped);
  });
  const onSkip = () => run(() => refresh(new Set(view!.skipped).add(current!.senseId)));
  const onPracticeEarly = () => run(() => refresh(view!.skipped, undefined, true));
  const onSuspend = () => run(async () => {
    await setSuspended(db, current!.senseId, true, Date.now());
    await refresh(view!.skipped);
  });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!view?.current || busyRef.current) return;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const target = e.target as Element;
      if (target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === ' ' && !view.revealed) {
        if (target.closest('button, a')) return; // 让焦点所在的按钮自己响应空格
        e.preventDefault();
        reveal();
      } else if (view.revealed) {
        const rating = ratingForKey(e.key, settings.easyButton);
        if (rating) onRate(rating);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!view) return <div className="loading">{t.common.loading}</div>;

  const progress = (
    <section className={`card ${styles.progress}`} aria-label={t.study.progressLabel} aria-live="polite" aria-atomic="true"
      title={t.study.answeredToday(view.reviewedToday)}>
      <StudyProgress label={t.study.newWords} completed={view.newLearned} remaining={view.newLeft} className={styles.newProgress} />
      <StudyProgress label={t.study.reviews} completed={view.reviewsCompleted} remaining={view.reviewLeft}
        laterToday={view.laterToday} className={styles.reviewProgress} />
    </section>
  );

  if (!current) {
    return (
      <div ref={pageRef} className={styles.page}>
        {progress}
        <div className={`card ${styles.finished}`}>
          <h1 tabIndex={-1}>{t.study.finished}</h1>
          {view.laterToday > 0 && view.nextLaterAtMs !== null && (
            <p className="muted">{t.study.laterAt(view.laterToday, formatTime(view.nextLaterAtMs, settings.timeZone, t.locale))}</p>
          )}
          <Link to="/" className="btn primary">{t.study.backToToday}</Link>
          {view.laterToday > 0 && (
            <button type="button" className="btn" disabled={busy} onClick={onPracticeEarly}>
              {t.study.practiceEarly(view.laterToday)}
            </button>
          )}
          {steps.length > 0 && <button type="button" className="btn" disabled={busy} onClick={onUndo}>{t.common.undo}</button>}
        </div>
      </div>
    );
  }

  const sense = vocab.senseById.get(current.senseId)!;
  const lexeme = vocab.lexemeById.get(sense.lexemeId)!;
  // 揭晓前放在固定的底栏里，方便连续略过认识的词；揭晓后底栏是评分，移到操作行。
  const knownButton = current.isNew && (
    <button type="button" className="btn" disabled={busy} title={t.study.knownTitle} onClick={onKnown}>{t.study.known}</button>
  );

  return (
    <div ref={pageRef} className={styles.page}>
      {progress}
      <WordFront key={`front:${sense.id}`} lexeme={lexeme} examples={vocab.meaning(sense).examples} revealed={view.revealed}
        isNew={current.isNew} voice={voice} rate={settings.speechRate} speechMode={settings.speechMode} />
      {view.revealed && (
        <section ref={answerRef} key={`answer:${sense.id}`} className={`${styles.reveal} ${styles.answerReveal}`} aria-label={t.study.answer} tabIndex={-1}>
          <div className={styles.revealContent}>
            <WordBack sense={sense} lexeme={lexeme} />
          </div>
        </section>
      )}

      <div className="row">
        <button type="button" className="btn" disabled={busy || steps.length === 0} onClick={onUndo}>{t.common.undo}</button>
        <button type="button" className="btn" disabled={busy} onClick={onSkip}>{t.study.skip}</button>
        <button type="button" className="btn" disabled={busy} onClick={onSuspend}>{t.study.suspend}</button>
        <Link to={`/word/${sense.id}`} className={`btn ${styles.detail}`}>{t.study.details}</Link>
        {view.revealed && knownButton}
      </div>

      <RatingBar revealed={view.revealed} easyButton={settings.easyButton} busy={busy} beforeReveal={knownButton}
        onReveal={reveal} onRate={onRate} />
    </div>
  );
}

function StudyProgress({ label, completed, remaining, laterToday = 0, className }: {
  label: string; completed: number; remaining: number; laterToday?: number; className: string;
}) {
  const { t } = useApp();
  const total = completed + remaining;
  const percent = total === 0 ? 100 : Math.floor(completed / total * 100);
  return (
    <div role="group" aria-label={label} className={`${styles.progressGroup} ${className}`}
      title={t.study.completedOf(completed, total)}>
      <strong>{label}</strong>
      <progress className={styles.progressBar} value={total === 0 ? 1 : completed} max={total || 1}
        aria-label={t.study.progressOf(label)} aria-valuetext={t.study.progressText(completed, total, remaining, percent)} />
      <span className={styles.progressPercent}>{percent}%</span>
      <span className={styles.progressRemaining}>{t.study.remaining(remaining)}{laterToday > 0 && <span>{t.study.laterParen(laterToday)}</span>}</span>
    </div>
  );
}

function formatTime(ms: number, timeZone: string, locale: string): string {
  return new Date(ms).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone });
}

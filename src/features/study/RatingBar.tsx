import { useRef, useState, type ReactNode } from 'react';
import { useApp } from '../../app/AppContext';
import type { Rating } from '../../domain/types';
import { safeStorage } from './display';
import styles from './StudyPage.module.css';

const GUIDE_KEY = 'ratingGuideSeen';

const BUTTONS: { rating: Rating; shortcut: string; color: string }[] = [
  { rating: 'Again', shortcut: '1', color: 'var(--again)' },
  { rating: 'Hard', shortcut: '2', color: 'var(--hard)' },
  { rating: 'Good', shortcut: '3', color: 'var(--good)' },
  { rating: 'Easy', shortcut: '4', color: 'var(--easy)' },
];

type Props = {
  revealed: boolean;
  easyButton: boolean;
  busy: boolean;
  /** 揭晓前放在「显示答案」旁边的按钮 */
  beforeReveal?: ReactNode;
  onReveal(): void;
  onRate(rating: Rating): void;
};

/** 固定在标签栏上方：揭晓前是「显示答案」，揭晓后是评分按钮。 */
export function RatingBar({ revealed, easyButton, busy, beforeReveal, onReveal, onRate }: Props) {
  const { t } = useApp();
  const [guideSeen, setGuideSeen] = useState(() => safeStorage.get(GUIDE_KEY) !== null);
  const firstRating = useRef<HTMLButtonElement>(null);

  function dismissGuide() {
    firstRating.current!.focus();
    safeStorage.set(GUIDE_KEY, '1');
    setGuideSeen(true);
  }

  if (!revealed) {
    return (
      <div className={`${styles.bar} ${styles.revealBar}`}>
        {beforeReveal}
        <button type="button" className="btn primary" aria-keyshortcuts="Space" onClick={onReveal}>
          {t.study.showAnswer}<kbd className={styles.shortcut} aria-hidden="true">{t.study.spaceKey}</kbd>
        </button>
      </div>
    );
  }
  return (
    <div className={styles.bar}>
      {!guideSeen && (
        <div className={styles.guide}>
          <span>{t.study.guide}</span>
          <button type="button" className={styles.guideClose} disabled={busy} aria-label={t.study.closeGuide} onClick={dismissGuide}>×</button>
        </div>
      )}
      <div className={styles.rates}>
        {BUTTONS.filter((b) => b.rating !== 'Easy' || easyButton).map((b) => (
          <button ref={b.rating === 'Again' ? firstRating : undefined} key={b.rating} type="button" className={styles.rate} style={{ color: b.color, borderColor: b.color }}
            disabled={busy} aria-keyshortcuts={b.shortcut} onClick={() => onRate(b.rating)}>
            {t.study.rating[b.rating]}<kbd className={styles.shortcut} aria-hidden="true">{b.shortcut}</kbd>
          </button>
        ))}
      </div>
    </div>
  );
}

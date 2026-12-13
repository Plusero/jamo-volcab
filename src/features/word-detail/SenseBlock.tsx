import type { Sense } from '../../domain/types';
import { useDutchVoice, useSpeak } from '../../platform/speech';
import { useApp } from '../../app/AppContext';
import { topicLabel } from '../shared/word';
import styles from './WordDetailPage.module.css';

/** 一个词义：释义、例句（带发音）、搭配、主题、等级和审校状态。 */
export function SenseBlock({ sense, current }: { sense: Sense; current: boolean }) {
  const { settings, vocab, t } = useApp();
  const meaning = vocab.meaning(sense);
  const mode = settings.speechMode ?? 'system';
  const { play, error, status } = useSpeak(mode, t.speech);
  const voice = useDutchVoice(settings.speechVoiceURI);
  const cefr = vocab.lexemeById.get(sense.lexemeId)?.cefr;
  return (
    <section className={`card ${styles.sense} ${current ? styles.current : ''}`}>
      <div className={styles.zh}>{meaning.gloss}</div>
      <ul className={styles.examples}>
        {meaning.examples.map((ex) => (
          <li key={ex.nl} className={styles.example}>
            {(mode === 'online' || voice) && (
              <button type="button" className="btn" aria-label={t.word.playExample} onClick={() => play(ex.nl, voice, settings.speechRate)}>🔊</button>
            )}
            <div className={styles.exampleText}>
              <div lang="nl">{ex.nl}</div>
              <div className="muted">{ex.translation}</div>
            </div>
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
      {mode === 'online' && status && <div className="muted" role="status">{status}</div>}
      {meaning.collocations.length > 0 && (
        <div><span className="muted">{t.word.collocations}</span><span>{meaning.collocations.join(t.word.collocationSeparator)}</span></div>
      )}
      <div className={styles.tags}>
        {sense.topics.map((x) => <span key={x} className={styles.tag}>{topicLabel(x, t)}</span>)}
        <span className={styles.tag}>{sense.level}</span>
        {cefr?.review_status === 'needs_review' && (
          <span className={`${styles.tag} ${styles.draft}`}>{t.cefr.tagNeedsReview(cefr.suggested_level)}</span>
        )}
        {cefr?.review_status === 'insufficient_evidence' && (
          <span className={`${styles.tag} ${styles.draft}`}>{t.cefr.tagInsufficient}</span>
        )}
        {(vocab.language === 'en' || sense.review === 'draft') && <span className={`${styles.tag} ${styles.draft}`}>{t.cefr.draft}</span>}
      </div>
    </section>
  );
}

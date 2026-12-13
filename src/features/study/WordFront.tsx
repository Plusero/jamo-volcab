import { useApp } from '../../app/AppContext';
import type { Meaning } from '../../application/vocab';
import type { Lexeme } from '../../domain/types';
import { useSpeak } from '../../platform/speech';
import { displayForm, posLabel, spokenForm } from '../shared/word';
import { TextbookFrequency } from '../shared/TextbookFrequency';
import { CefrBadge } from '../shared/CefrBadge';
import { SpeakButton } from './SpeakButton';
import styles from './StudyPage.module.css';

type Props = {
  lexeme: Lexeme;
  examples: Meaning['examples'];
  revealed: boolean;
  isNew: boolean;
  voice: SpeechSynthesisVoice | null;
  rate: 'normal' | 'slow';
  speechMode?: 'online' | 'system';
};

export function WordFront({ lexeme, examples, revealed, isNew, voice, rate, speechMode = 'system' }: Props) {
  const { t } = useApp();
  const { play, error, status } = useSpeak(speechMode, t.speech);
  const canSpeak = speechMode === 'online' || voice !== null;
  return (
    <div className={`card ${styles.front}`}>
      {isNew && <span className={styles.badge}>{t.study.newBadge}</span>}
      <h1 className={styles.lemma} lang="nl" tabIndex={-1}>{displayForm(lexeme)}</h1>
      <div className={styles.meta}>
        <span className="muted">{posLabel(lexeme.pos, t)}</span>
        <CefrBadge assessment={lexeme.cefr} />
      </div>
      <TextbookFrequency rank={lexeme.textbookFrequencyRank} />
      {canSpeak && <SpeakButton onClick={() => play(spokenForm(lexeme), voice, rate)} label={t.word.speakWord} />}
      <ul className={`${styles.examples} ${styles.frontExamples}`} aria-label={t.word.examples}>
        {examples.map((ex) => (
          <li key={ex.nl}>
            <div className={styles.exNl}>
              <span lang="nl">{ex.nl}</span>
              {canSpeak && <SpeakButton onClick={() => play(ex.nl, voice, rate)} label={t.word.speakExample} small />}
            </div>
            {revealed && (
              <div className={styles.reveal}>
                <div className={styles.revealContent}><div className="muted">{ex.translation}</div></div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
      {speechMode === 'online' && status && <div className="muted" role="status">{status}</div>}
    </div>
  );
}

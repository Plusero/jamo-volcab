import { CEFR_LEVELS } from '../../domain/types';
import type { CefrAssessment } from '../../domain/types';
import { useApp } from '../../app/AppContext';
import styles from './WordDetailPage.module.css';

export function CefrDetails({ assessment }: { assessment: CefrAssessment }) {
  const { t } = useApp();
  const na = t.common.notAvailable;
  return (
    <details className={`card ${styles.cefr}`}>
      <summary>{t.cefr.detailsSummary}</summary>
      <p>
        {t.cefr.detailsLevels(assessment.first_occurrence_level ?? na, assessment.suggested_level ?? t.common.none, assessment.final_level ?? na)}
      </p>
      <p className="muted">{t.cefr.detailsNote}</p>
      {assessment.raw.map((row, index) => (
        <table key={index}>
          <caption>{row.word} · {row.tag}</caption>
          <thead><tr><th scope="col">{t.cefr.level}</th><th scope="col">F</th><th scope="col">D</th></tr></thead>
          <tbody>
            {CEFR_LEVELS.map((level) => (
              <tr key={level}><th scope="row">{level}</th><td>{row.F[level] ?? '—'}</td><td>{row.D[level] ?? '—'}</td></tr>
            ))}
          </tbody>
        </table>
      ))}
    </details>
  );
}

import type { CefrAssessment } from '../../domain/types';
import { useApp } from '../../app/AppContext';
import styles from './CefrBadge.module.css';

export function CefrBadge({ assessment }: { assessment?: CefrAssessment }) {
  const { t } = useApp();
  const needsReview = assessment?.review_status === 'needs_review';
  const insufficient = assessment?.review_status === 'insufficient_evidence';
  const title = needsReview
    ? t.cefr.reviewTitle(assessment.suggested_level)
    : t.cefr.defaultTitle;

  return (
    <span className={`${styles.badge} ${needsReview || insufficient ? styles.review : ''}`}
      title={assessment ? title : t.cefr.noData}>
      <strong>CEFR {assessment?.final_level ?? t.common.notAvailable}</strong>
      {needsReview && <span>{t.cefr.needsReview}</span>}
      {insufficient && <span>{t.cefr.insufficient}</span>}
    </span>
  );
}

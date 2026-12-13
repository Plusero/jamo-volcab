import { useApp } from '../../app/AppContext';

type Props = { rank?: number };

export function TextbookFrequency({ rank }: Props) {
  const { t } = useApp();
  return (
    <span className="muted" title={t.frequency.title}>
      {t.frequency.label}{rank === undefined ? t.common.notAvailable : t.frequency.rank(rank.toLocaleString(t.locale))}
    </span>
  );
}

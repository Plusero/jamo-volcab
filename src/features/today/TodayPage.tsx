import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { languageOf } from '../../application/settings';
import { getToday, type Today } from '../../application/study';
import { newWordOrder } from '../../application/vocab';
import china from '../../assets/china.svg';
import uk from '../../assets/uk.svg';
import { LANGUAGES, LANGUAGE_NAMES } from '../../i18n/messages';
import { StartLevelSelect } from '../shared/StartLevelSelect';
import styles from './TodayPage.module.css';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const FLAGS = { zh: china, en: uk };

export function TodayPage() {
  const { db, vocab, settings, updateSettings, t } = useApp();
  const [today, setToday] = useState<Today | null>(null);
  const [, setCrash] = useState();
  const newWords = useMemo(() => newWordOrder(vocab, settings.startLevel), [vocab, settings.startLevel]);

  useEffect(() => {
    let live = true;
    const load = () => {
      getToday(db, newWords, Date.now())
        .then((next) => { if (live) setToday(next); })
        // 交给 ErrorBoundary：在渲染期间抛出
        .catch((e: unknown) => setCrash(() => { throw e; }));
    };
    // iPhone 主屏幕应用从后台恢复时不会重新加载页面，可能已经过了 04:00，也可能有卡到期。
    const onVisibilityChange = () => { if (document.visibilityState === 'visible') load(); };
    load();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      live = false;
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [db, newWords]);

  if (!today) return <div className="loading">{t.common.loading}</div>;

  const { queue } = today;
  const dueNow = queue.due.length;
  const newLeft = queue.newSenseIds.length;
  const finished = dueNow === 0 && newLeft === 0 && queue.laterToday === 0;
  const needBackup = settings.lastExportAtMs === null || Date.now() - settings.lastExportAtMs > WEEK_MS;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t.today.title}</h1>
        <fieldset className={styles.languages} aria-label={t.settings.language}>
          {LANGUAGES.map((language) => (
            <label key={language} lang={language === 'zh' ? 'zh-CN' : 'en'}>
              <input type="radio" name="language" checked={languageOf(settings) === language}
                onChange={() => updateSettings({ language })} />
              <img src={FLAGS[language]} alt="" width="24" height="16" />
              {LANGUAGE_NAMES[language]}
            </label>
          ))}
        </fieldset>
      </header>

      <section className={`card ${styles.stats}`} aria-label={t.today.overview}>
        <Stat value={dueNow} label={t.today.due} />
        <Stat value={newLeft} label={t.today.newLeft} />
        <Stat value={today.reviewedToday} label={t.today.reviewedToday} />
      </section>
      {queue.laterToday > 0 && <p className="muted">{t.today.later(queue.laterToday)}</p>}

      {!today.started && (
        <label className={`card ${styles.startLevel}`}>
          <strong>{t.today.startLevelTitle}</strong>
          <StartLevelSelect />
          <span className="muted">{t.settings.startLevelHelp} {t.today.startLevelLater}</span>
        </label>
      )}

      {finished ? (
        <p className={styles.done}>{t.today.done}</p>
      ) : (
        <Link to="/study" className={`btn primary ${styles.start}`}>{t.today.start}</Link>
      )}

      {needBackup && (
        <Link to="/settings" className={`card ${styles.backup}`}>
          <strong>{t.today.backupDue}</strong>
          <span className="muted">
            {settings.lastExportAtMs === null ? t.today.neverExported : t.today.exportOld}
            {' '}{t.today.backupHint}
          </span>
        </Link>
      )}

      <aside className={`card ${styles.storageNotice}`} aria-label={t.today.storageLabel}>
        <strong>{t.today.storageTitle}</strong>
        <p className="muted">{t.today.storageBody}</p>
        <Link to="/settings">{t.today.storageLink}</Link>
      </aside>

      <p className={`muted ${styles.version}`}>{t.today.vocabVersion(vocab.version)}</p>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className={styles.stat}>
      <div className={styles.value}>{value}</div>
      <div className="muted">{label}</div>
    </div>
  );
}

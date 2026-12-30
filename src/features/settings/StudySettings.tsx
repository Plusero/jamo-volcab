import { useId, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { StartLevelSelect } from '../shared/StartLevelSelect';
import styles from './SettingsPage.module.css';

function NumberField({ label, value, onSave }: { label: string; value: number; onSave(v: number): void }) {
  const [text, setText] = useState(String(value));
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input
        type="number" inputMode="numeric" min={0} step={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const n = Number(text);
          if (text.trim() !== '' && Number.isInteger(n) && n >= 0) onSave(n);
          else setText(String(value));
        }}
      />
    </label>
  );
}

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch (error) {
    if (error instanceof RangeError) return false;
    throw error;
  }
}

export function StudySettings() {
  const { settings, updateSettings, t } = useApp();
  const [tz, setTz] = useState(settings.timeZone);
  const [tzInvalid, setTzInvalid] = useState(false);
  const tzErrorId = useId();

  return (
    <section className="card">
      <h2>{t.settings.study}</h2>
      <NumberField label={t.settings.dailyTarget} value={settings.dailyTarget} onSave={(dailyTarget) => updateSettings({ dailyTarget })} />
      <NumberField label={t.settings.newLimit} value={settings.newLimit} onSave={(newLimit) => updateSettings({ newLimit })} />
      <label className={styles.field}>
        <span>{t.settings.startLevel}</span>
        <StartLevelSelect />
      </label>
      <p className={`muted ${styles.help}`}>{t.settings.startLevelHelp} {t.settings.startLevelReviews}</p>
      <label className={styles.field}>
        <span>{t.settings.timeZone}</span>
        <input
          type="text" value={tz} autoCapitalize="off" autoCorrect="off" spellCheck={false}
          aria-invalid={tzInvalid} aria-describedby={tzInvalid ? tzErrorId : undefined}
          onChange={(e) => {
            const v = e.target.value;
            setTz(v);
            if (tzInvalid && isTimeZone(v.trim())) setTzInvalid(false);
          }}
          onBlur={() => {
            const v = tz.trim();
            const ok = isTimeZone(v);
            setTzInvalid(!ok);
            if (ok) {
              setTz(v);
              if (v !== settings.timeZone) void updateSettings({ timeZone: v });
            }
          }}
        />
      </label>
      <p id={tzErrorId} className={styles.error} aria-live="polite">
        {tzInvalid ? t.settings.timeZoneInvalid : ''}
      </p>
      <label className={styles.field}>
        <span>{t.settings.easyButton}</span>
        <input
          className={styles.check} type="checkbox" checked={settings.easyButton}
          onChange={(e) => updateSettings({ easyButton: e.target.checked })}
        />
      </label>
    </section>
  );
}

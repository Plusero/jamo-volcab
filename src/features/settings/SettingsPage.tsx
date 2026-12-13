import { useApp } from '../../app/AppContext';
import { languageOf } from '../../application/settings';
import { LANGUAGES, LANGUAGE_NAMES } from '../../i18n/messages';
import { DataSettings } from './DataSettings';
import { PrefsSettings } from './PrefsSettings';
import styles from './SettingsPage.module.css';
import { StudySettings } from './StudySettings';

export function SettingsPage() {
  const { vocab, settings, updateSettings, t } = useApp();
  return (
    <div className={styles.page}>
      <h1>{t.settings.title}</h1>
      <section className="card">
        {/* 双语标题：看不懂当前界面语言的人也能找到 */}
        <fieldset className={styles.choices}>
          <legend>{t.settings.language}</legend>
          {LANGUAGES.map((value) => (
            <label key={value} className={styles.choice} lang={value === 'zh' ? 'zh-CN' : 'en'}>
              <input type="radio" name="language" checked={languageOf(settings) === value}
                onChange={() => updateSettings({ language: value })} />
              {LANGUAGE_NAMES[value]}
            </label>
          ))}
        </fieldset>
      </section>
      <StudySettings />
      <PrefsSettings />
      <DataSettings />
      <section className="card">
        <h2>{t.settings.about}</h2>
        <div>{t.settings.vocabVersion(vocab.version)}</div>
        <div>{t.settings.appVersion(__APP_VERSION__)}</div>
        <div className="muted">{t.settings.source}</div>
      </section>
    </div>
  );
}

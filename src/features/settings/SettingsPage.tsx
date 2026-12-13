import { sources } from '../../../content/sources/sources.json';
import { useApp } from '../../app/AppContext';
import { languageOf } from '../../application/settings';
import { LANGUAGES, LANGUAGE_NAMES } from '../../i18n/messages';
import { DataSettings } from './DataSettings';
import { PrefsSettings } from './PrefsSettings';
import styles from './SettingsPage.module.css';
import { StudySettings } from './StudySettings';

const nt2lex = sources.find((s) => s.role === 'primary-reference')!;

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
        <h3>{t.settings.credits}</h3>
        <p>
          <a href={nt2lex.pageUrl}>NT2Lex CGN {nt2lex.version}</a> · <a href={nt2lex.licenseUrl}>{nt2lex.license}</a>
        </p>
        <p>{t.settings.source}</p>
        <p lang="en" className="muted">{nt2lex.citation} <a href={nt2lex.paperUrl}>NT2Lex paper</a></p>
        <p>{t.settings.drafts}</p>
        <p>{t.settings.scheduler} <a href="https://github.com/open-spaced-repetition/ts-fsrs">Open Spaced Repetition · ts-fsrs</a></p>
        <div><a href={`${import.meta.env.BASE_URL}third-party-licenses.txt`}>{t.settings.notices}</a></div>
        {import.meta.env.PROD && (
          <div><a href={`${import.meta.env.BASE_URL}dependency-licenses.txt`}>{t.settings.licenses}</a></div>
        )}
      </section>
    </div>
  );
}

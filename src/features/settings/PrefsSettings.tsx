import { useApp } from '../../app/AppContext';
import type { Settings } from '../../domain/types';
import { pickDutchVoice, useDutchVoices, useSpeak } from '../../platform/speech';
import styles from './SettingsPage.module.css';

const RATES: Settings['speechRate'][] = ['normal', 'slow'];
const SPEECH_MODES: NonNullable<Settings['speechMode']>[] = ['online', 'system'];
const THEMES: Settings['theme'][] = ['system', 'light', 'dark'];
const PALETTES: NonNullable<Settings['palette']>[] = ['standard', 'colorblind'];

/** [值, 显示名] 列表 */
const withLabels = <T extends string>(values: T[], labels: Record<T, string>): [T, string][] => values.map((v) => [v, labels[v]]);

function Radios<T extends string>({ name, label, options, value, onChange }: {
  name: string; label: string; options: [T, string][]; value: T; onChange(v: T): void;
}) {
  return (
    <fieldset className={styles.choices}>
      <legend>{label}</legend>
      {options.map(([v, label]) => (
        <label key={v} className={styles.choice}>
          <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

export function PrefsSettings() {
  const { settings, updateSettings, t } = useApp();
  const s = t.settings;
  const voices = useDutchVoices();
  const voice = pickDutchVoice(voices, settings.speechVoiceURI);
  const mode = settings.speechMode ?? 'system';
  const { play, error, status } = useSpeak(mode, t.speech);
  return (
    <>
      <section className="card">
        <h2>{s.speech}</h2>
        <Radios name="speech-mode" label={s.speechMode} options={withLabels(SPEECH_MODES, s.speechModes)} value={mode} onChange={(speechMode) => updateSettings({ speechMode })} />
        <Radios name="rate" label={s.rate} options={withLabels(RATES, s.rates)} value={settings.speechRate} onChange={(speechRate) => updateSettings({ speechRate })} />
        {mode === 'online' ? (
          <>
            <p className="muted">{s.onlineHelp}</p>
            <button type="button" className="btn" onClick={() => play('Goedemorgen! Hoe gaat het met je?', null, settings.speechRate)}>{s.tryOnline}</button>
          </>
        ) : (
          <>
            <label className={styles.field}>
              {s.voice}
              <select className={styles.voiceSelect} value={voices.some((v) => v.voiceURI === settings.speechVoiceURI) ? settings.speechVoiceURI ?? '' : ''}
                onChange={(event) => updateSettings({ speechVoiceURI: event.target.value || null })}>
                <option value="">{s.autoVoice}</option>
                {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{s.voiceOption(v.name, v.lang)}</option>)}
              </select>
            </label>
            <div className="muted">{voice ? s.voiceName(voice.name) : s.noVoice}</div>
            {voice && (
              <>
                <div className={styles.choices}>
                  <button type="button" className="btn" onClick={() => play('Goedemorgen! Hoe gaat het met je?', voice, settings.speechRate)}>{s.tryVoice(voice.name)}</button>
                  <button type="button" className="btn" onClick={() => play('Goedemorgen! Hoe gaat het met je?', null, settings.speechRate)}>{s.trySystemDefault}</button>
                </div>
                <p className="muted">{s.voiceHelp}</p>
              </>
            )}
          </>
        )}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className="muted" role="status">{status}</div>
      </section>
      <section className="card">
        <h2>{s.appearance}</h2>
        <Radios name="theme" label={s.theme} options={withLabels(THEMES, s.themes)} value={settings.theme} onChange={(theme) => updateSettings({ theme })} />
        <Radios name="palette" label={s.palette} options={withLabels(PALETTES, s.palettes)} value={settings.palette ?? 'standard'} onChange={(palette) => updateSettings({ palette })} />
        <p className="muted">{s.paletteHelp}</p>
      </section>
    </>
  );
}

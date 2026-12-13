import { useApp } from '../../app/AppContext';
import type { Settings } from '../../domain/types';
import { pickDutchVoice, useDutchVoices, useSpeak } from '../../platform/speech';
import styles from './SettingsPage.module.css';

const RATES: [Settings['speechRate'], string][] = [['normal', '正常'], ['slow', '慢速']];
const SPEECH_MODES: [NonNullable<Settings['speechMode']>, string][] = [['online', '在线发音（Google）'], ['system', '设备语音']];
const THEMES: [Settings['theme'], string][] = [['system', '跟随系统'], ['light', '浅色'], ['dark', '深色']];
const PALETTES: [NonNullable<Settings['palette']>, string][] = [['standard', '标准'], ['colorblind', '色弱友好']];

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
  const { settings, updateSettings } = useApp();
  const voices = useDutchVoices();
  const voice = pickDutchVoice(voices, settings.speechVoiceURI);
  const mode = settings.speechMode ?? 'system';
  const { play, error, status } = useSpeak(mode);
  return (
    <>
      <section className="card">
        <h2>发音</h2>
        <Radios name="speech-mode" label="发音方式" options={SPEECH_MODES} value={mode} onChange={(speechMode) => updateSettings({ speechMode })} />
        <Radios name="rate" label="语速" options={RATES} value={settings.speechRate} onChange={(speechRate) => updateSettings({ speechRate })} />
        {mode === 'online' ? (
          <>
            <p className="muted">需联网。点击喇叭时，将当前荷兰语单词或例句发送给 Google 合成并直接播放。兼容接口可能限流或暂时不可用。</p>
            <button type="button" className="btn" onClick={() => play('Goedemorgen! Hoe gaat het met je?', null, settings.speechRate)}>试听在线发音</button>
          </>
        ) : (
          <>
            <label className={styles.field}>
              朗读语音
              <select className={styles.voiceSelect} value={voices.some((v) => v.voiceURI === settings.speechVoiceURI) ? settings.speechVoiceURI ?? '' : ''}
                onChange={(event) => updateSettings({ speechVoiceURI: event.target.value || null })}>
                <option value="">自动选择</option>
                {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}（{v.lang}）</option>)}
              </select>
            </label>
            <div className="muted">{voice ? `语音：${voice.name}` : '未找到荷兰语语音'}</div>
            {voice && (
              <>
                <div className={styles.choices}>
                  <button type="button" className="btn" onClick={() => play('Goedemorgen! Hoe gaat het met je?', voice, settings.speechRate)}>试听 {voice.name}</button>
                  <button type="button" className="btn" onClick={() => play('Goedemorgen! Hoe gaat het met je?', null, settings.speechRate)}>试听系统默认荷兰语</button>
                </div>
                <p className="muted">若当前语音无声，可选择列表中的其他荷兰语语音试听。选择会保存，并用于单词和例句朗读。</p>
              </>
            )}
          </>
        )}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className="muted" role="status">{status}</div>
      </section>
      <section className="card">
        <h2>外观</h2>
        <Radios name="theme" label="主题" options={THEMES} value={settings.theme} onChange={(theme) => updateSettings({ theme })} />
        <Radios name="palette" label="配色" options={PALETTES} value={settings.palette ?? 'standard'} onChange={(palette) => updateSettings({ palette })} />
        <p className="muted">「色弱友好」让评分按钮在红绿色弱、蓝黄色弱下也容易区分：暖色表示没想起，冷色表示想起来了。</p>
      </section>
    </>
  );
}

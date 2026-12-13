import { useState } from 'react';
import { useApp } from '../../app/AppContext';
import type { Lexeme, Sense } from '../../domain/types';
import { aiWordPrompt, copyText, deeplTranslateUrl, googleTranslateUrl, VAN_DALE_URL, verbixDutchUrl } from '../../platform/dictionary-links';
import styles from './LookupActions.module.css';

/** zhOnly：只面向中文用户的服务，英文界面不显示。 */
const AI_SERVICES = [
  { name: 'ChatGPT', href: 'https://chatgpt.com/', logo: styles.openai, prefill: true, zhOnly: false },
  { name: 'Gemini', href: 'https://gemini.google.com/app', logo: styles.gemini, prefill: false, zhOnly: false },
  { name: 'Claude', href: 'https://claude.ai/new', logo: styles.claude, prefill: true, zhOnly: false },
  { name: '千问', href: 'https://www.qianwen.com/', logo: styles.qwen, prefill: false, zhOnly: true },
  { name: '豆包', href: 'https://www.doubao.com/chat/', logo: styles.doubao, prefill: false, zhOnly: true },
];

export function LookupActions({ lexeme, sense }: { lexeme: Lexeme; sense: Sense }) {
  const { vocab, t } = useApp();
  const l = t.lookup;
  const [message, setMessage] = useState('');
  const [, setCrash] = useState();
  const prompt = aiWordPrompt(lexeme, sense.examples, t);
  const target = vocab.language;
  const services = AI_SERVICES.filter((s) => target === 'zh' || !s.zhOnly);
  const names = (prefill: boolean) => services.filter((s) => s.prefill === prefill).map((s) => s.name).join(l.listSeparator);

  function askAI(service: (typeof AI_SERVICES)[number]) {
    if (service.prefill) {
      setMessage(l.prefilled(service.name));
      return;
    }
    void copyText(prompt)
      .then(() => setMessage(l.copied(service.name)))
      .catch((error: unknown) => setCrash(() => { throw error; }));
  }

  return (
    <div className={styles.actions}>
      <div className={styles.lookupGrid}>
        <a className={styles.action} href={googleTranslateUrl(lexeme.lemma, target === 'en' ? 'en' : 'zh-CN')} target="_blank" rel="noopener noreferrer" aria-label={l.googleWordLabel} title={l.googleWordTitle}>
          <span className={`${styles.logo} ${styles.google}`} aria-hidden="true" /><span>{l.translateWord}</span>
        </a>
        <a className={styles.action} href={googleTranslateUrl(sense.examples[0].nl, target === 'en' ? 'en' : 'zh-CN')} target="_blank" rel="noopener noreferrer" aria-label={l.googleExampleLabel} title={l.googleExampleTitle}>
          <span className={`${styles.logo} ${styles.google}`} aria-hidden="true" /><span>{l.translateExample}</span>
        </a>
        <a className={styles.action} href={deeplTranslateUrl(lexeme.lemma, target)} target="_blank" rel="noopener noreferrer" aria-label={l.deeplWordLabel} title={l.deeplWordTitle}>
          <span className={`${styles.logo} ${styles.deepl}`} aria-hidden="true" /><span>{l.deeplWord}</span>
        </a>
        <a className={styles.action} href={deeplTranslateUrl(sense.examples[0].nl, target)} target="_blank" rel="noopener noreferrer" aria-label={l.deeplExampleLabel} title={l.deeplExampleTitle}>
          <span className={`${styles.logo} ${styles.deepl}`} aria-hidden="true" /><span>{l.deeplExample}</span>
        </a>
        <a className={styles.action} href={VAN_DALE_URL} target="_blank" rel="noopener noreferrer" title={l.vanDaleTitle}>
          <span className={`${styles.logo} ${styles.book}`} aria-hidden="true" /><span>Van Dale<small className={styles.secondary}>{l.loginRequired}</small></span>
        </a>
        {lexeme.pos === 'verb' && (
          <a className={styles.action} href={verbixDutchUrl(lexeme.lemma)} target="_blank" rel="noopener noreferrer" aria-label={l.verbixLabel} title={l.verbixTitle(lexeme.lemma)}>
            <span className={`${styles.logo} ${styles.book}`} aria-hidden="true" /><span>Verbix<small className={styles.secondary}>{l.conjugation}</small></span>
          </a>
        )}
      </div>
      <strong>{l.askAi}</strong>
      <div className={styles.aiGrid} role="group" aria-label={l.askAiGroup}>
        {services.map((service) => (
          <a key={service.name} className={styles.action} href={service.prefill ? `${service.href}?${new URLSearchParams({ q: prompt })}` : service.href} target="_blank" rel="noopener noreferrer" onClick={() => askAI(service)} aria-label={l.askService(service.name)} title={service.prefill ? l.prefillTitle(service.name) : l.pasteTitle(service.name)}>
            <span className={`${styles.logo} ${service.logo}`} aria-hidden="true" /><span>{service.name}{!service.prefill && <small className={styles.secondary}>{l.needsPaste}</small>}</span>
          </a>
        ))}
      </div>
      <p className={styles.notice} role="status">{message || l.notice(names(true), names(false))}</p>
    </div>
  );
}

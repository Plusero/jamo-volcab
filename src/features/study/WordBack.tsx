import { useEffect, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { getNote, updateNote } from '../../application/notes';
import { LookupActions } from '../shared/LookupActions';
import type { Lexeme, Note, Sense } from '../../domain/types';
import styles from './StudyPage.module.css';

type Props = {
  sense: Sense;
  lexeme: Lexeme;
};

/** 用 `key={sense.id}` 渲染，切换词义时状态自然重置。 */
export function WordBack({ sense, lexeme }: Props) {
  const { vocab, t } = useApp();
  const vf = lexeme.verbForms;
  const meaning = vocab.meaning(sense);

  return (
    <div className={`card ${styles.back}`}>
      <div className={styles.zh}>{meaning.gloss}</div>

      {(lexeme.plural || vf) && (
        <div className={styles.forms}>
          {lexeme.plural && <>{t.word.plural} <span lang="nl">{lexeme.plural}</span>{vf && '　'}</>}
          {vf && <span lang="nl">{vf.past} · {vf.pastParticiple} · {vf.aux}</span>}
        </div>
      )}
      {meaning.collocations.length > 0 && (
        <div className={styles.forms}>{t.word.collocations}<span>{meaning.collocations.join(' / ')}</span></div>
      )}

      <NoteEditor senseId={sense.id} />

      <LookupActions lexeme={lexeme} sense={sense} />
    </div>
  );
}

function NoteEditor({ senseId }: { senseId: string }) {
  const { db, t } = useApp();
  const [note, setNote] = useState<Note | null>(null);
  const [draft, setDraft] = useState('');
  const [, setCrash] = useState();

  useEffect(() => {
    getNote(db, senseId)
      .then((n) => { setNote(n); setDraft(n.text); })
      .catch((e: unknown) => setCrash(() => { throw e; }));
  }, [db, senseId]);

  async function save(patch: Partial<Omit<Note, 'senseId'>>) {
    await updateNote(db, senseId, patch);
    setNote((n) => n && { ...n, ...patch });
  }
  const onError = (e: unknown) => setCrash(() => { throw e; });

  return (
    <div className={styles.note}>
      <div className="row">
        <label htmlFor="note-text" className="muted">{t.common.note}</label>
        <button type="button" className={styles.star} disabled={!note} aria-pressed={note?.starred ?? false}
          aria-label={note?.starred ? t.common.unstar : t.common.star}
          onClick={() => note && save({ starred: !note.starred }).catch(onError)}>
          {note?.starred ? '★' : '☆'}
        </button>
      </div>
      <textarea id="note-text" className={styles.textarea} rows={2} disabled={!note} value={draft}
        placeholder={t.word.notePlaceholder}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => { if (note && draft !== note.text) save({ text: draft }).catch(onError); }} />
    </div>
  );
}

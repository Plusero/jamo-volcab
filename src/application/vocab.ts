import type { Lexeme, Sense, Vocab, VocabTranslation } from '../domain/types';
import { MESSAGES, type Language } from '../i18n/messages';

/** 当前释义语言下的一个词义：中文直接取自词库，英文取自 vocab-en.json。 */
export type Meaning = {
  gloss: string;
  examples: { nl: string; translation: string }[];
  collocations: string[];
};

export type VocabIndex = {
  version: string;
  language: Language;
  senseById: Map<string, Sense>;
  lexemeById: Map<string, Lexeme>;
  /** 未退役词义，按学习顺序排列 */
  senseOrder: string[];
  gloss(sense: Sense): string;
  meaning(sense: Sense): Meaning;
};

/** 切换语言时复用荷兰语词库和索引，只需另读英文释义。 */
export async function loadVocab(language: Language, current?: VocabIndex): Promise<VocabIndex> {
  const get = async <T,>(file: string): Promise<T> => {
    const res = await fetch(`${import.meta.env.BASE_URL}vocabulary/${file}`);
    if (!res.ok) throw new Error(MESSAGES[language].error.vocabLoad(res.status));
    return (await res.json()) as T;
  };
  const [index, translation] = await Promise.all([
    current ?? get<Vocab>('vocab.json'),
    language === 'en' ? get<VocabTranslation>('vocab-en.json') : undefined,
  ]);
  return indexVocab(index, translation);
}

export function indexVocab(v: Vocab | VocabIndex, translation?: VocabTranslation): VocabIndex {
  const index = 'senses' in v ? {
    version: v.version,
    senseById: new Map(v.senses.map((s) => [s.id, s])),
    lexemeById: new Map(v.lexemes.map((l) => [l.id, l])),
    senseOrder: v.senses.filter((s) => !s.retired).map((s) => s.id),
  } : v;
  return {
    ...index,
    language: translation ? 'en' : 'zh',
    gloss: (sense) => translation?.senses[sense.id]?.gloss ?? sense.zh,
    meaning(sense) {
      const t = translation?.senses[sense.id];
      return {
        gloss: t?.gloss ?? sense.zh,
        examples: sense.examples.map((e, i) => ({ nl: e.nl, translation: t?.examples[i] ?? e.zh })),
        collocations: t?.collocations ?? sense.collocations ?? [],
      };
    },
  };
}

export type SearchFilter = { q?: string; pos?: string; topic?: string; level?: string };
export type SearchRow = { sense: Sense; lexeme: Lexeme };

export function searchSenses(ix: VocabIndex, f: SearchFilter, offset = 0, limit = 50) {
  const q = f.q?.trim().toLowerCase();
  const rows: SearchRow[] = [];
  for (const id of ix.senseOrder) {
    const sense = ix.senseById.get(id)!;
    const lexeme = ix.lexemeById.get(sense.lexemeId)!;
    if (f.level && lexeme.cefr?.final_level !== f.level) continue;
    if (f.pos && lexeme.pos !== f.pos) continue;
    if (f.topic && !sense.topics.includes(f.topic)) continue;
    if (q && !lexeme.lemma.toLowerCase().includes(q) && !ix.gloss(sense).toLowerCase().includes(q)) continue;
    rows.push({ sense, lexeme });
  }
  return { rows: rows.slice(offset, offset + limit), total: rows.length };
}

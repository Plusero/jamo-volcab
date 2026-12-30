import { CEFR_LEVELS, START_LEVELS, type Lexeme, type Sense, type StartLevel, type Vocab, type VocabTranslation } from '../domain/types';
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

/** 教材词频前 200 名里的 A1 词（de、zijn、en…）算零基础内容，只有选 A0 才会学到。 */
const BASICS_MAX_RANK = 200;

/**
 * 新词的学习顺序。A0：全部词，按词库顺序（常用词在前）。
 * A1–C1：先学所选等级的词，再逐级往上；同一等级内保持词库顺序。
 */
export function newWordOrder(ix: Pick<VocabIndex, 'senseOrder' | 'senseById' | 'lexemeById'>, startLevel: StartLevel = 'A0'): string[] {
  if (startLevel === 'A0') return ix.senseOrder;
  const levels: readonly string[] = CEFR_LEVELS;
  // 没有等级的是 dank je wel 之类的日常短语，按 A1 处理。
  const levelOf = (id: string) => Math.max(0, levels.indexOf(ix.senseById.get(id)!.level));
  const isBasic = (id: string) => {
    const sense = ix.senseById.get(id)!;
    return sense.level === 'A1' && (ix.lexemeById.get(sense.lexemeId)!.textbookFrequencyRank ?? Infinity) <= BASICS_MAX_RANK;
  };
  return ix.senseOrder
    .filter((id) => levelOf(id) >= levels.indexOf(startLevel) && !isBasic(id))
    .sort((a, b) => levelOf(a) - levelOf(b));
}

/**
 * 每个起始等级的典型教材词频排名，保留两位有效数字，供选择等级时参考。
 * A0 是基础词的范围；其余取该等级中间一半的词。等级按首次出现划分，不按词频，从最小到最大几乎都覆盖整个词库，没有参考价值。
 */
export function startLevelRanks(ix: Pick<VocabIndex, 'lexemeById'>): Partial<Record<StartLevel, [number, number]>> {
  const ranks: Partial<Record<StartLevel, number[]>> = {};
  for (const { cefr, textbookFrequencyRank: rank } of ix.lexemeById.values()) {
    const level = cefr?.final_level;
    if (!level || !rank) continue;
    (ranks[level === 'A1' && rank <= BASICS_MAX_RANK ? 'A0' : level] ??= []).push(rank);
  }
  const result: Partial<Record<StartLevel, [number, number]>> = {};
  for (const level of START_LEVELS) {
    const sorted = ranks[level]?.sort((a, b) => a - b);
    if (!sorted) continue;
    const at = (p: number) => Number(sorted[Math.floor((sorted.length - 1) * p)]!.toPrecision(2));
    result[level] = level === 'A0' ? [at(0), at(1)] : [at(0.25), at(0.75)];
  }
  return result;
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

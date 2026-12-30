import { expect, it } from 'vitest';
import { indexVocab, newWordOrder, searchSenses, startLevelRanks } from '../../src/application/vocab';
import type { CefrAssessment, CefrLevel, Sense, Vocab } from '../../src/domain/types';

function grade(level: CefrLevel, suggested: CefrLevel | null = null): CefrAssessment {
  return { first_occurrence_level: level, final_level: level, suggested_level: suggested, review_status: suggested ? 'needs_review' : 'reliable', raw: [] };
}

function sense(id: string, level: string, topic = '学习'): Sense {
  return { id, lexemeId: id, level, topics: [topic], zh: '词义', review: 'draft', examples: [{ nl: 'Een voorbeeld.', zh: '一个例子。' }] };
}

it('CEFR 等级与文本、词性、主题共同筛选，待复核建议不改变最终等级', () => {
  const vocab: Vocab = {
    version: 'test',
    lexemes: [
      { id: 'a', lemma: 'boek', pos: 'noun', cefr: grade('A1', 'B2') },
      { id: 'b', lemma: 'boekenkast', pos: 'noun', cefr: grade('A1') },
      { id: 'c', lemma: 'boekhandel', pos: 'noun', cefr: grade('B2') },
      { id: 'd', lemma: 'boeken', pos: 'verb', cefr: grade('A1') },
      { id: 'e', lemma: 'boekje', pos: 'noun' },
    ],
    senses: [sense('a', 'A1'), sense('b', 'A1', '住房'), sense('c', 'B2'), sense('d', 'A1'), sense('e', 'A1')],
  };
  const ix = indexVocab(vocab);
  const filters = { q: 'BOEK', pos: 'noun', topic: '学习' };
  expect(searchSenses(ix, { ...filters, level: 'A1' }).rows.map((r) => r.sense.id)).toEqual(['a']);
  expect(searchSenses(ix, { ...filters, level: 'B2' }).rows.map((r) => r.sense.id)).toEqual(['c']);
  expect(searchSenses(ix, {}).total).toBe(5); // 无 NT2Lex 分级的词保留在全部结果中。
});

it('先按等级筛选再分页，返回该等级的正确总数', () => {
  const senses = Array.from({ length: 60 }, (_, i) => sense(`s-${i}`, i < 50 ? 'A1' : 'B2'));
  const ix = indexVocab({
    version: 'test',
    lexemes: senses.map((s, i) => ({ id: s.lexemeId, lemma: s.id, pos: 'noun', cefr: grade(i < 50 ? 'A1' : 'B2') })),
    senses,
  });
  const result = searchSenses(ix, { level: 'B2' }, 3, 2);
  expect(result.total).toBe(10);
  expect(result.rows.map((r) => r.sense.id)).toEqual(['s-53', 's-54']);
});

it('英文释义覆盖中文的释义、例句译文和搭配；搜索匹配当前语言；缺英文时退回中文', () => {
  const vocab: Vocab = {
    version: 'test',
    lexemes: [{ id: 'a', lemma: 'fiets', pos: 'noun' }, { id: 'b', lemma: 'boek', pos: 'noun' }],
    senses: [{ ...sense('a', 'A1'), zh: '自行车', collocations: ['op de fiets 骑车'] }, { ...sense('b', 'A1'), zh: '书' }],
  };
  const ix = indexVocab(vocab, {
    version: 'test', language: 'en',
    senses: { a: { gloss: 'bicycle', examples: ['An example.'], collocations: ['op de fiets by bike'] } },
  });
  expect(ix.language).toBe('en');
  expect(ix.meaning(vocab.senses[0])).toEqual({
    gloss: 'bicycle',
    examples: [{ nl: 'Een voorbeeld.', translation: 'An example.' }],
    collocations: ['op de fiets by bike'],
  });
  expect(ix.meaning(vocab.senses[1]).gloss).toBe('书');
  expect(searchSenses(ix, { q: 'BICYCLE' }).rows.map((r) => r.sense.id)).toEqual(['a']);
  expect(searchSenses(ix, { q: '自行车' }).total).toBe(0);
  expect(searchSenses(indexVocab(vocab), { q: '自行车' }).rows.map((r) => r.sense.id)).toEqual(['a']);
});

it('起始等级：A0 保持词库顺序；其他等级先学该等级的词再逐级往上，A1 跳过最常用的基础词', () => {
  const rows = [
    ['de', 'A1', 1], ['zo', 'A2', 50], ['week', 'A1', 200], ['regering', 'B1', 900], ['bed', 'A1', 222],
    ['koning', 'A2', 140], ['octrooi', 'C1', 9000], ['besef', 'B2', 4000], ['dank je wel', 'sample'],
  ] as const;
  const ix = indexVocab({
    version: 'test',
    lexemes: rows.map(([id, , rank]) => ({ id, lemma: id, pos: 'noun', textbookFrequencyRank: rank })),
    senses: rows.map(([id, level]) => sense(id, level)),
  });
  const all = rows.map(([id]) => id);
  expect(newWordOrder(ix)).toEqual(all); // 旧设置没有起始等级
  expect(newWordOrder(ix, 'A0')).toEqual(all);
  expect(newWordOrder(ix, 'A1')).toEqual(['bed', 'dank je wel', 'zo', 'koning', 'regering', 'besef', 'octrooi']);
  expect(newWordOrder(ix, 'A2')).toEqual(['zo', 'koning', 'regering', 'besef', 'octrooi']);
  expect(newWordOrder(ix, 'B2')).toEqual(['besef', 'octrooi']);
  expect(newWordOrder(ix, 'C1')).toEqual(['octrooi']);
  expect(ix.senseOrder).toEqual(all); // 排序不改动词库顺序
});

it('起始等级的词频范围：A0 是最常用的基础词，其余取中间一半，并保留两位有效数字', () => {
  const rows = [
    ['A1', 1], ['A1', 90], ['A1', 200], // 基础词，只算进 A0
    ['A1', 201], ['A1', 512], ['A1', 987], ['A1', 1876], ['A1', 15222], // 极端值不影响范围
    ['B1', 5153], ['C1', undefined],
  ] as const;
  const lexemes = rows.map(([level, rank], i) => ({ id: `${i}`, lemma: `${i}`, pos: 'noun', cefr: grade(level), textbookFrequencyRank: rank }));
  expect(startLevelRanks(indexVocab({ version: 'test', lexemes, senses: [] }))).toEqual({ A0: [1, 200], A1: [510, 1900], B1: [5200, 5200] });
});

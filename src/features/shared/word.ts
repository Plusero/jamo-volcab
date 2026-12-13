import type { Lexeme } from '../../domain/types';
import type { Messages } from '../../i18n/messages';

/** 词性标签（取值见 scripts/content-normalize.ts 和 content/curated）；未知词性原样显示。 */
export const posLabel = (pos: string, t: Messages) => t.pos[pos] ?? pos;

/** 主题标签：词库里是中文，英文界面显示译名；未知主题原样显示。 */
export const topicLabel = (topic: string, t: Messages) => t.topics[topic] ?? topic;

/** 显示形式：名词带冠词，de/het 两个都显示。 */
export const displayForm = (l: Lexeme) => (l.article ? `${l.article} ${l.lemma}` : l.lemma);

/** 朗读形式：de/het 只读第一个冠词。 */
export const spokenForm = (l: Lexeme) => (l.article ? `${l.article.split('/')[0]} ${l.lemma}` : l.lemma);

export const formatDateTime = (ms: number, locale: string) =>
  new Date(ms).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });

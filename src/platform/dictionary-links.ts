import type { Lexeme } from '../domain/types';
import { MESSAGES, type Messages } from '../i18n/messages';

/** Google 翻译链接：荷兰语 → 简体中文（默认）或英文。 */
export function googleTranslateUrl(text: string, tl: 'zh-CN' | 'en' = 'zh-CN'): string {
  return `https://translate.google.com/?${new URLSearchParams({ sl: 'nl', tl, text, op: 'translate' })}`;
}

/** DeepL 网页翻译链接：荷兰语 → 简体中文（默认）或英文。 */
export function deeplTranslateUrl(text: string, target: 'zh' | 'en' = 'zh'): string {
  return `https://www.deepl.com/translator#nl/${target}/${encodeURIComponent(text)}`;
}

/** Verbix 当前荷兰语动词的变位页面。 */
export function verbixDutchUrl(verb: string): string {
  return `https://www.verbix.com/dutch/verb/${encodeURIComponent(verb)}`;
}

/** Van Dale 首页。免费版已停止服务，需登录，不做深链。 */
export const VAN_DALE_URL = 'https://zoeken.vandale.nl/';

/** 生成只包含当前词条与荷兰语语境的提问，提问语言跟随界面。 */
export function aiWordPrompt(lexeme: Pick<Lexeme, 'lemma' | 'pos'>, examples: { nl: string }[], t: Messages = MESSAGES.zh): string {
  return t.lookup.prompt(lexeme.lemma, lexeme.pos, examples.map((example) => example.nl));
}

/** 将提问复制到剪贴板。 */
export function copyText(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

import type { CodeSnippet, Lang } from '../domain/types';
import { esc } from './dom';

// Farver som IntelliJ New UI, skemaet "Dark".
const JAVA_KW = new Set('abstract assert boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static super switch synchronized this throw throws try var void volatile while true false null record'.split(' '));
const SQL_KW = new Set('ADD ALL AND AS ASC AUTO_INCREMENT BETWEEN BOOLEAN BY CASCADE CHAR CHECK CONSTRAINT COUNT CREATE CURRENT_TIMESTAMP DATABASE DATE DATETIME DECIMAL DEFAULT DELETE DESC DISTINCT DROP EXISTS FALSE FOR FOREIGN FROM GROUP HAVING IF IN INNER INSERT INT INTEGER INTERVAL INTO IS JOIN KEY LEFT LIMIT MONTH NOT NULL ON OR ORDER PRIMARY REFERENCES SELECT SET TABLE TRUE UNIQUE UPDATE USE VALUES VARCHAR WHERE YEAR'.split(' '));

const span = (cls: string, t: string) => `<span class="${cls}">${esc(t)}</span>`;

export function highlight(lang: Lang, src: string, fields: string[] = []): string {
  let out = '';
  let last = 0;
  const each = (re: RegExp, token: (m: RegExpExecArray, after: string) => string) => {
    let m: RegExpExecArray | null;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index)) + token(m, src.slice(re.lastIndex));
      last = re.lastIndex;
    }
  };
  if (lang === 'html') {
    each(/(<!--[\s\S]*?-->)|(<\/?)([\w:-]+)|(\/?>)|("[^"]*"|'[^']*')|([\w:-]+)(?==)/g, m =>
      m[1] ? span('cm', m[1]) : m[2] ? span('tg', m[2] + m[3]) : m[4] ? span('tg', m[4]) : m[5] ? span('s', m[5]) : span('at', m[6]));
  } else if (lang === 'sql') {
    each(/(--[^\n]*)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)/g, m =>
      m[1] ? span('cm', m[1]) : m[2] ? span('s', m[2]) : m[3] ? span('n', m[3]) : SQL_KW.has(m[4].toUpperCase()) ? span('k', m[4]) : esc(m[4]));
  } else if (lang === 'css') {
    each(/(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(#[0-9a-fA-F]{3,8}\b|-?\d+(?:\.\d+)?(?:px|rem|em|%|s|vh|vw)?)|([\w-]+)(?=\s*:[^:])/g, m =>
      m[1] ? span('cm', m[1]) : m[2] ? span('s', m[2]) : m[3] ? span('n', m[3]) : span('fd', m[4]));
  } else {
    let prev = '';
    each(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])')|(@\w+)|(\b\d+(?:\.\d+)?[LlFfDd]?\b)|(\b[A-Za-z_]\w*\b)/g, (m, after) => {
      const w = m[5];
      const call = /^\s*\(/.test(after);
      const html = m[1] ? span('cm', m[1]) : m[2] ? span('s', m[2]) : m[3] ? span('an', m[3]) : m[4] ? span('n', m[4])
        : JAVA_KW.has(w) ? span('k', w)
          : /^[A-Z][A-Z0-9_]+$/.test(w) ? span('cn', w)          // konstanter og enum-værdier
            : call && prev !== 'new' && /^[a-z]/.test(w) ? span('fn', w)   // metodekald
              : fields.includes(w) && !call ? span('fd', w)        // klassens felter
                : esc(w);
      if (w) prev = w;
      return html;
    });
  }
  return out + esc(src.slice(last));
}

/** Et kodeudsnit med linjenumre fra repoet. */
export function codeBlock(snippet: CodeSnippet): string {
  return snippet.parts.map(p =>
    `<div class="part"><pre class="ln">${p.code.split('\n').map((_, k) => p.start + k).join('\n')}</pre><pre><code>${highlight(p.lang, p.code, p.fields)}</code></pre></div>`).join('');
}

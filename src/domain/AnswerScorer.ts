import type { Flashcard } from './types';

export interface AnswerScore {
  /** 0–100: vægtet andel af kortets nøgleord, som svaret rammer. */
  percent: number;
  verdict: 'right' | 'partial' | 'wrong';
  hits: string[];
  misses: string[];
}

// Ord, der ikke siger noget om indholdet.
const STOP = new Set(('og i at en et den det de der til på med for af som er ikke kan så men om har var fra eller også man skal når hvor hvad hvilke hvilken '
  + 'alle ved ud over under efter før mellem hver sin sit sine deres dens dets jeres vores kun bliver blive blevet være fx osv ind op ned nu her da hvis end '
  + 'mere flere mest meget få ens selv uden igen dvs bruges bruger brug hvorfor hvordan hos jer jeres man mens enten både samme anden andet andre nogle '
  + 'via står ligger giver gør får sker egne egen eget kaldes hedder fordi derfor altid aldrig '
  + 'the a an of to and or is in on for it its').split(' '));

const SUFFIXES = ['ernes', 'erne', 'ende', 'enes', 'ene', 'ens', 'ets', 'er', 'en', 'et', 'es', 'e', 's'];

function stem(word: string): string {
  for (const s of SUFFIXES) if (word.length - s.length >= 4 && word.endsWith(s)) return word.slice(0, -s.length);
  return word;
}

/** Ord i en tekst uden fyldord, som [ordstamme, ordet som det står]. */
function words(text: string): [string, string][] {
  const found = text.replace(/`/g, ' ').replace(/(\d)\.(?=\d{3}\b)/g, '$1')   // 1.560 = 1560
    .match(/[A-Za-z0-9ÆØÅæøåéü_]+/g) ?? [];
  return found.filter(w => !STOP.has(w.toLowerCase()) && (w.length > 1 || /\d/.test(w))).map(w => [stem(w.toLowerCase()), w]);
}

/** Ordstammer i en tekst, uden fyldord og bøjningsendelser. */
export function terms(text: string): string[] {
  return words(text).map(w => w[0]);
}

function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

/** Samme ord, samme ordstamme eller en lille stavefejl. */
function same(a: string, b: string): boolean {
  if (a === b) return true;
  if (/\d/.test(a) || /\d/.test(b)) return false;      // tal skal være præcise
  const short = Math.min(a.length, b.length);
  if (short >= 4 && (a.startsWith(b) || b.startsWith(a))) return true;
  if (short >= 5) return editDistance(a, b) <= (short >= 9 ? 2 : 1);
  return false;
}

function verdictOf(percent: number): AnswerScore['verdict'] {
  return percent >= 70 ? 'right' : percent >= 35 ? 'partial' : 'wrong';
}

/** Lægger betydningen (0–100 fra sprogmodellen) til nøgleordene. Den kan kun trække scoren op. */
export function withMeaning(keywords: AnswerScore, meaning: number): AnswerScore {
  const percent = Math.max(keywords.percent, Math.round((keywords.percent + 2 * meaning) / 3));
  return { ...keywords, percent, verdict: verdictOf(percent) };
}

/**
 * Vurderer et skrevet svar mod kortets bagside ud fra nøgleord.
 * Synonymer fanges ikke her. Det gør SemanticScorer, når AI-vurdering er slået til.
 */
export class AnswerScorer {
  private readonly idf = new Map<string, number>();
  private readonly docs: number;

  constructor(cards: Flashcard[]) {
    this.docs = cards.length;
    for (const c of cards) for (const t of new Set(terms(c.back))) this.idf.set(t, (this.idf.get(t) ?? 0) + 1);
  }

  /** Kortets nøgleord: ord fra svaret, som ikke allerede står i spørgsmålet. */
  keyTerms(card: Flashcard): Map<string, string> {
    const asked = terms(card.front), keys = new Map<string, string>();
    for (const [t, w] of words(card.back)) if (!keys.has(t) && !asked.some(a => same(a, t))) keys.set(t, w);
    return keys;
  }

  /** Sand, hvis svaret kun gentager ord fra spørgsmålet eller fyldord. */
  addsNothing(card: Flashcard, answer: string): boolean {
    const asked = terms(card.front);
    return terms(answer).every(g => asked.some(a => same(a, g)));
  }

  score(card: Flashcard, answer: string): AnswerScore {
    const given = terms(answer);
    const accepted = !!card.accept && terms(card.accept).every(a => given.some(g => same(a, g)));
    const shown = this.keyTerms(card), keys = [...shown.keys()];
    const weight = (t: string) => Math.log(this.docs / (this.idf.get(t) ?? 1)) + 1;  // sjældne fagord tæller mest
    const hits = keys.filter(k => given.some(g => same(g, k)));
    const misses = keys.filter(k => !hits.includes(k));
    const total = keys.reduce((s, k) => s + weight(k), 0);
    // 75 % af nøgleordene giver fuld score: ingen skal skrive svaret ord for ord.
    const percent = accepted ? 100 : total ? Math.min(100, Math.round(100 * hits.reduce((s, k) => s + weight(k), 0) / (0.75 * total))) : 0;
    misses.sort((a, b) => weight(b) - weight(a));
    return { percent, verdict: verdictOf(percent), hits: hits.map(k => shown.get(k)!), misses: misses.map(k => shown.get(k)!) };
  }
}

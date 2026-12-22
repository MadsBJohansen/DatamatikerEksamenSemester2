import type { Flashcard } from '../domain/types';
import type { LanguageModel } from './LanguageModel';

const REFERENCES = 8;

/** Vurderer, om et svar betyder det samme som kortets svar. */
export class SemanticScorer {
  constructor(private readonly cards: Flashcard[], private readonly model: Pick<LanguageModel, 'embed'>) {}

  /** 0–100: hvor tæt svaret er på kortets svar, målt mod hvor tæt det er på tilfældige andre kort. */
  async score(card: Flashcard, answer: string): Promise<number> {
    const step = Math.floor(this.cards.length / REFERENCES);
    const at = this.cards.indexOf(card);
    const others = Array.from({ length: REFERENCES - 1 }, (_, i) => this.cards[(at + (i + 1) * step) % this.cards.length]);
    const [mine, target, ...rest] = await this.model.embed([answer, card.back, ...others.map(c => c.back)]);
    const base = rest.reduce((sum, v) => sum + dot(mine, v), 0) / rest.length;
    return meaningPercent(dot(mine, target), base);
  }
}

/**
 * Lighed omsat til procent. Lighed med urelaterede kort giver 0.
 * shortcut: 0.7 er et skøn, ikke målt på rigtige svar. Justér den, hvis scoren er for streng eller for mild.
 */
export function meaningPercent(similarity: number, base: number): number {
  return Math.round(100 * Math.min(1, Math.max(0, (similarity - base) / (0.7 * (1 - base)))));
}

function dot(a: number[], b: number[]): number {
  return a.reduce((sum, x, i) => sum + x * b[i], 0);
}

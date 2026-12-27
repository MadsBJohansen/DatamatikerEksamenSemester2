import { describe, expect, it } from 'vitest';
import { FLASHCARDS } from '../src/data/flashcards';
import { meaningPercent } from '../src/ai/SemanticScorer';
import { AnswerScorer, withMeaning } from '../src/domain/AnswerScorer';

const scorer = new AnswerScorer(FLASHCARDS);
const card = (front: string) => FLASHCARDS.find(c => c.front.startsWith(front))!;

describe('AnswerScorer', () => {
  const c = card('Hvad er forskellen på en klasse og et objekt?');

  it('giver fuld score for bagsiden selv', () => {
    for (const x of FLASHCARDS) expect(scorer.score(x, x.back).percent, x.id).toBe(100);
  });

  it('godtager et svar med egne ord og bøjninger', () => {
    const s = scorer.score(c, 'Klassen er en skabelon med felter og metoder, objektet er en instans lavet med new');
    expect(s.verdict).toBe('right');
  });

  it('giver delvis score for et halvt svar og 0 for noget forkert', () => {
    expect(scorer.score(c, 'en skabelon med felter og metoder').verdict).toBe('partial');
    expect(scorer.score(c, 'det ved jeg ikke').percent).toBe(0);
    expect(scorer.score(c, '').percent).toBe(0);
  });

  it('tæller ikke ord, der bare gentager spørgsmålet', () => {
    expect(scorer.score(c, 'forskellen på klasse og objekt').percent).toBe(0);
  });
});

describe('kort svar og betydning', () => {
  it('godtager et tal, når kortet kun spørger om det', () => {
    const pert = card('Beregn PERT for O = 2');
    expect(scorer.score(pert, '5 timer').percent).toBe(100);
    expect(scorer.score(pert, '6 timer').percent).toBeLessThan(70);
  });

  it('læser 1560 og 1.560 som samme tal', () => {
    const price = card('En bil har grundprisen 144.000 kr.');
    expect(scorer.score(price, '1560, 1482 og 1404').percent).toBe(100);
    expect(scorer.score(price, '1.560, 1.482 og 1.404 kr.').percent).toBe(100);
    expect(scorer.score(price, '1560').percent).toBeLessThan(70);
  });

  it('lader betydning trække op, men aldrig ned', () => {
    const c = card('Hvad er forskellen på en klasse og et objekt?');
    const words = scorer.score(c, 'en skabelon');
    expect(withMeaning(words, 100).verdict).toBe('right');
    expect(withMeaning(words, 0).percent).toBe(words.percent);
    expect(scorer.addsNothing(c, 'forskellen på klasse og objekt')).toBe(true);
    expect(meaningPercent(0.2, 0.2)).toBe(0);
    expect(meaningPercent(1, 0.2)).toBe(100);
  });
});

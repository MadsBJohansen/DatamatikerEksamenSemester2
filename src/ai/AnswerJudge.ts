import { AnswerScorer, withMeaning, type AnswerScore } from '../domain/AnswerScorer';
import type { Flashcard } from '../domain/types';
import type { LanguageModel } from './LanguageModel';
import { SemanticScorer } from './SemanticScorer';

export interface Judgement {
  score: AnswerScore;
  /** Nøgleordenes egen procent. */
  keywords: number;
  /** Betydningens procent, eller null når kun nøgleord er brugt. */
  meaning: number | null;
}

/** Samler vurderingen af et svar: altid nøgleord, og betydning når sprogmodellen er klar. */
export class AnswerJudge {
  private readonly words: AnswerScorer;
  private readonly semantic: SemanticScorer;

  constructor(cards: Flashcard[], private readonly model: Pick<LanguageModel, 'ready' | 'embed'>) {
    this.words = new AnswerScorer(cards);
    this.semantic = new SemanticScorer(cards, model);
  }

  async judge(card: Flashcard, answer: string, useAi: boolean): Promise<Judgement> {
    const score = this.words.score(card, answer);
    const onlyWords = { score, keywords: score.percent, meaning: null };
    if (!useAi || !this.model.ready) return onlyWords;
    try {
      const meaning = this.words.addsNothing(card, answer) ? 0 : await this.semantic.score(card, answer);
      return { score: withMeaning(score, meaning), keywords: score.percent, meaning };
    } catch (e) {
      console.error(e);
      return onlyWords;
    }
  }
}

import type { QuizProgress } from '../app/ProgressStore';
import type { QuizCategory, QuizQuestion } from './types';

export const WRONG_FILTER = 'Forkerte';

// Faste, men blandede rækkefølger af de tre svar (det rigtige står ikke altid først).
const PERMS = [[0, 1, 2], [1, 0, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0]];

export interface AnswerOption { text: string; correct: boolean }

/** Navigation og svar i én quizkategori. Tilstanden ligger i QuizProgress, så den kan gemmes. */
export class QuizSession {
  constructor(readonly category: QuizCategory, private readonly progress: QuizProgress) {}

  get topics(): string[] {
    return [...new Set(this.category.questions.map(q => q.topic))];
  }

  /** Alle spørgsmål, samlet pr. emne, i proceslinjens rækkefølge. */
  get ordered(): QuizQuestion[] {
    return this.topics.flatMap(t => this.category.questions.filter(q => q.topic === t));
  }

  /** Spørgsmålene i det aktuelle filter. */
  get list(): QuizQuestion[] {
    const { topic } = this.progress;
    if (topic === WRONG_FILTER) return this.ordered.filter(q => this.progress.answers[q.id] === 0);
    return this.ordered.filter(q => !topic || q.topic === topic);
  }

  get filter(): string { return this.progress.topic; }
  get position(): number { return this.progress.pos; }
  get finished(): boolean { return this.progress.pos >= this.list.length; }

  get current(): QuizQuestion | undefined {
    const list = this.list;
    if (!list.length && this.progress.topic) { this.progress.topic = ''; return this.current; }
    this.progress.pos = Math.max(0, Math.min(this.progress.pos, list.length));
    return list[this.progress.pos];
  }

  result(id: string): 0 | 1 | undefined { return this.progress.answers[id]; }
  get correctCount(): number { return Object.values(this.progress.answers).filter(a => a === 1).length; }
  get answeredCount(): number { return Object.keys(this.progress.answers).length; }
  get wrongIds(): string[] { return this.ordered.filter(q => this.progress.answers[q.id] === 0).map(q => q.id); }

  options(q: QuizQuestion): AnswerOption[] {
    const all = [q.correct, ...q.wrong];
    let h = 7;
    for (const ch of this.category.id + q.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return PERMS[h % PERMS.length].map(i => ({ text: all[i], correct: i === 0 }));
  }

  /** Registrerer et svar. Returnerer false, hvis spørgsmålet allerede er besvaret. */
  answer(q: QuizQuestion, correct: boolean): boolean {
    if (this.progress.answers[q.id] !== undefined) return false;
    this.progress.answers[q.id] = correct ? 1 : 0;
    return true;
  }

  setFilter(topic: string): void { this.progress.topic = topic; this.progress.pos = 0; }
  next(): void { this.progress.pos = Math.min(this.progress.pos + 1, this.list.length); }
  prev(): void { this.progress.pos = Math.max(0, Math.min(this.progress.pos, this.list.length) - 1); }
  restart(): void { this.progress.pos = 0; }

  /** Hop til et spørgsmål. Et filter, der ikke indeholder det, fjernes. */
  goTo(id: string): void {
    if (!this.list.some(q => q.id === id)) this.progress.topic = '';
    this.progress.pos = this.list.findIndex(q => q.id === id);
  }

  reset(): void {
    this.progress.answers = {};
    this.progress.topic = '';
    this.progress.pos = 0;
  }
}

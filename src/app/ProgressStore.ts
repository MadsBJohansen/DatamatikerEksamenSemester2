import type { Progress, QuizProgress } from '../domain/progress';

const KEY = 'bilabonnement-eksamenstraening-v1';

const emptyQuiz = (): QuizProgress => ({ answers: {}, topic: '', pos: 0 });

function fresh(): Progress {
  return {
    theme: 'dark',
    view: '',
    sql: { solved: [], drafts: {}, current: '' },
    quiz: {},
    flash: { subject: 'all', marks: {}, topic: '', pos: 0, shuffled: false, ai: false, seed: 1 },
  };
}

/** Gemmer fremskridt i browserens localStorage. Fejler stille, fx i privat tilstand. */
export class ProgressStore {
  readonly state: Progress;

  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'> | null = ProgressStore.defaultStorage()) {
    const base = fresh();
    try {
      const saved = JSON.parse(this.storage?.getItem(KEY) ?? 'null') as Partial<Progress> | null;
      if (saved) {
        Object.assign(base, saved);
        base.sql = { ...fresh().sql, ...saved.sql };
        base.flash = { ...fresh().flash, ...saved.flash };
        base.quiz = { ...saved.quiz };
      }
    } catch { /* ødelagt eller utilgængelig storage: start forfra */ }
    this.state = base;
  }

  quiz(categoryId: string): QuizProgress {
    return (this.state.quiz[categoryId] ??= emptyQuiz());
  }

  save(): void {
    try { this.storage?.setItem(KEY, JSON.stringify(this.state)); } catch { /* fuld eller blokeret */ }
  }

  private static defaultStorage(): Storage | null {
    try { return globalThis.localStorage ?? null; } catch { return null; }
  }
}

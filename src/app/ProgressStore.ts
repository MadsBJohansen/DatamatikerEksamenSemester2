import type { SubjectId } from '../domain/types';

export interface QuizProgress {
  /** 1 = rigtigt, 0 = forkert, pr. spørgsmåls-id. */
  answers: Record<string, 0 | 1>;
  /** '' = alle, 'Forkerte' = kun forkert besvarede, ellers et emne. */
  topic: string;
  pos: number;
}

export interface FlashProgress {
  subject: 'all' | SubjectId;
  /** 1 = kunne, 0 = kunne ikke, pr. kort-id. */
  marks: Record<string, 0 | 1>;
  /** '' = alle, 'Øv' = kun dem jeg ikke kunne, ellers et emne. */
  topic: string;
  pos: number;
  shuffled: boolean;
  /** AI-vurdering af svar er slået til. */
  ai: boolean;
  seed: number;
}

export interface Progress {
  view: string;
  sql: { solved: string[]; drafts: Record<string, string>; current: string };
  quiz: Record<string, QuizProgress>;
  flash: FlashProgress;
}

const KEY = 'bilabonnement-eksamenstraening-v1';

export const emptyQuiz = (): QuizProgress => ({ answers: {}, topic: '', pos: 0 });

function fresh(): Progress {
  return {
    view: 'sql',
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

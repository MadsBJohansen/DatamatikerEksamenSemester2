import type { SubjectId } from './types';

// Det, der gemmes mellem besøg. ProgressStore læser og skriver det.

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
  theme: 'dark' | 'light';
  /** Det spil, man sidst havde åbent. */
  view: string;
  sql: { solved: string[]; drafts: Record<string, string>; current: string };
  quiz: Record<string, QuizProgress>;
  flash: FlashProgress;
}

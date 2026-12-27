import type { CodeSnippet, QuizCategory } from '../../domain/types';
import snippets from '../generated/code-snippets.json';
import { ITO_QUESTIONS } from './ito';
import { PROGRAMMERING_QUESTIONS } from './programmering';
import { SYSTEMUDVIKLING_QUESTIONS } from './systemudvikling';
import { TEKNOLOGI_QUESTIONS } from './teknologi';

export const QUIZ_CATEGORIES: QuizCategory[] = [
  { id: 'prog', name: 'Programmering', blurb: 'Quiz om jeres egen kode', questions: PROGRAMMERING_QUESTIONS },
  { id: 'su', name: 'Systemudvikling', blurb: 'Quiz om UML, GRASP, Scrum og test', questions: SYSTEMUDVIKLING_QUESTIONS },
  { id: 'ito', name: 'IT og forretning', blurb: 'Quiz om SWOT, risici og interessenter', questions: ITO_QUESTIONS },
  { id: 'tek', name: 'Teknologi', blurb: 'Quiz om MySQL, Maven, Git og HTTP', questions: TEKNOLOGI_QUESTIONS },
];

/** Kodeudsnit fra repoet pr. spørgsmåls-id (genereres af `npm run sync`). */
export const CODE_SNIPPETS = snippets as Record<string, CodeSnippet>;

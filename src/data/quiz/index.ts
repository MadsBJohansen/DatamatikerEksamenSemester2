import type { CodeSnippet, QuizCategory } from '../../domain/types';
import snippets from '../generated/code-snippets.json';
import { ITO_QUESTIONS } from './ito';
import { PROGRAMMERING_QUESTIONS } from './programmering';
import { SYSTEMUDVIKLING_QUESTIONS } from './systemudvikling';

export const QUIZ_CATEGORIES: QuizCategory[] = [
  { id: 'prog', name: 'Programmering', intro: 'Spørgsmål til jeres egen kode: controllere, services, repositories, Thymeleaf, databasen og CSS.', questions: PROGRAMMERING_QUESTIONS },
  { id: 'su', name: 'Systemudvikling', intro: 'MVC, GRASP, Gestalt, Golden Rules, normalisering, UML, Scrum, krav og test.', questions: SYSTEMUDVIKLING_QUESTIONS },
  { id: 'ito', name: 'IT og forretning', intro: 'Feasibility study, interessentanalyse, risikoanalyse, SWOT, implementering og virksomhedssystemer.', questions: ITO_QUESTIONS },
];

/** Kodeudsnit fra repoet pr. spørgsmåls-id (genereres af `npm run sync`). */
export const CODE_SNIPPETS = snippets as Record<string, CodeSnippet>;

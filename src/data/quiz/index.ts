import type { CodeSnippet, QuizCategory } from '../../domain/types';
import snippets from '../generated/code-snippets.json';
import { ITO_QUESTIONS } from './ito';
import { PROGRAMMERING_QUESTIONS } from './programmering';
import { SYSTEMUDVIKLING_QUESTIONS } from './systemudvikling';
import { TEKNOLOGI_QUESTIONS } from './teknologi';

export const QUIZ_CATEGORIES: QuizCategory[] = [
  { id: 'prog', name: 'Programmering', sign: '{ }', intro: 'Spørgsmål til jeres egen kode: controllere, services, repositories, Thymeleaf, databasen og CSS.', questions: PROGRAMMERING_QUESTIONS },
  { id: 'su', name: 'Systemudvikling', sign: '1..*', intro: 'MVC, GRASP, Gestalt, Golden Rules, normalisering, UML, Scrum, krav og test.', questions: SYSTEMUDVIKLING_QUESTIONS },
  { id: 'ito', name: 'IT og forretning', sign: 'S × K', intro: 'Feasibility study, interessentanalyse, risikoanalyse, SWOT, implementering og virksomhedssystemer.', questions: ITO_QUESTIONS },
  { id: 'tek', name: 'Teknologi', sign: ':8080', intro: 'MySQL og scripts, Maven, Spring Boot, opsætning på target-maskinen, Git, CI og HTTP.', questions: TEKNOLOGI_QUESTIONS },
];

/** Kodeudsnit fra repoet pr. spørgsmåls-id (genereres af `npm run sync`). */
export const CODE_SNIPPETS = snippets as Record<string, CodeSnippet>;

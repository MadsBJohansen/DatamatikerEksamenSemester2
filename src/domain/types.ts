// Fælles datatyper. Data ligger i src/data, logik i domain/, db/ og ui/.

export interface ExerciseLevel {
  id: number;
  name: string;
}

export interface Exercise {
  id: string;
  level: number;
  title: string;
  /** Opgaveteksten (HTML, fx <code>-tags). */
  task: string;
  tables: string;
  /** Én korrekt løsning i MySQL-syntaks. */
  solution: string;
  hint: string;
  /** Rækkefølgen af rækkerne tæller (ORDER BY). */
  ordered?: boolean;
  /** Kontrolforespørgsel for INSERT/UPDATE/DELETE: databasen sammenlignes bagefter. */
  check?: string;
}

export interface QuizQuestion {
  /** Fast id, fx "p01". Bruges til gemt fremskridt og til kodeudsnit. */
  id: string;
  topic: string;
  /** Tekst med `kode` i backticks. */
  text: string;
  correct: string;
  wrong: [string, string];
  explain: string;
}

export interface QuizCategory {
  id: string;
  name: string;
  intro: string;
  /** Kort tegn på startsiden, fx "{ }". */
  sign: string;
  questions: QuizQuestion[];
}

export type Lang = 'java' | 'html' | 'sql' | 'css';

export interface CodePart {
  lang: Lang;
  code: string;
  /** Linjenummer i repoet, hvor udsnittet starter. */
  start: number;
  /** Felter i klassen, så de kan farves som i IntelliJ. */
  fields: string[];
}

export interface CodeSnippet {
  caption: string;
  parts: CodePart[];
}

export type SubjectId = 'prog' | 'su' | 'ito' | 'tek';

export interface Subject {
  id: SubjectId;
  name: string;
  /** ECTS i studieordningen (2. delprøve af førsteårseksamen). */
  ects: number;
  /** Kapitler i rapporten, der hører til faget. */
  chapters: string;
  /** Faget andel af rapportens fagkapitler (tegn). */
  reportShare: number;
}

export interface Flashcard {
  id: string;
  subject: SubjectId;
  topic: string;
  /** Spørgsmål eller begreb (forside). */
  front: string;
  /** Svar (bagside). */
  back: string;
  /** Kort svar, der alene er nok til fuld score, fx et tal. */
  accept?: string;
}

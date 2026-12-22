import type { Flashcard, Subject } from '../../domain/types';
import { ITO_CARDS } from './ito';
import { PROGRAMMERING_CARDS } from './programmering';
import { SYSTEMUDVIKLING_CARDS } from './systemudvikling';
import { TEKNOLOGI_CARDS } from './teknologi';

// Fagene i 2. delprøve af førsteårseksamen (studieordningen, afsnit 5) og deres vægt i rapporten.
// reportShare = fagets kapitler i fanen RAPPORT målt i tegn (kapitel 2–8):
//   ITO kap. 2 (13.329) · SU kap. 3, 4, 5 og 8 (42.556) · Teknologi kap. 6 (6.552) · Programmering kap. 7 (5.644)
export const SUBJECTS: Subject[] = [
  { id: 'prog', name: 'Programmering', ects: 30, chapters: 'Kap. 7 Implementering', reportShare: 5644 / 68081 },
  { id: 'su', name: 'Systemudvikling', ects: 15, chapters: 'Kap. 3 Systemkrav, 4 Scrum, 5 Systemdesign, 8 Test', reportShare: 42556 / 68081 },
  { id: 'ito', name: 'IT- og forretningsudvikling', ects: 10, chapters: 'Kap. 2 IT- og forretningsudvikling', reportShare: 13329 / 68081 },
  { id: 'tek', name: 'Teknologi', ects: 5, chapters: 'Kap. 6 Teknologi', reportShare: 6552 / 68081 },
];

const TOTAL_ECTS = SUBJECTS.reduce((s, x) => s + x.ects, 0);

/** Fagets tilsigtede andel af kortene: gennemsnittet af ECTS-andel og rapport-andel. */
export function targetShare(subject: Subject): number {
  return (subject.ects / TOTAL_ECTS + subject.reportShare) / 2;
}

export const FLASHCARDS: Flashcard[] = [...PROGRAMMERING_CARDS, ...SYSTEMUDVIKLING_CARDS, ...ITO_CARDS, ...TEKNOLOGI_CARDS];

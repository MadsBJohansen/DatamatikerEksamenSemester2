import type { Flashcard, Subject } from '../../domain/types';
import { ITO_CARDS } from './ito';
import { PROGRAMMERING_CARDS } from './programmering';
import { SYSTEMUDVIKLING_CARDS } from './systemudvikling';
import { TEKNOLOGI_CARDS } from './teknologi';

// Fagene i 2. delprøve af førsteårseksamen (studieordningen, afsnit 5) og deres vægt i rapporten.
// reportShare = fagets kapitler i fanen RAPPORT målt i tegn, inkl. tabeller (kapitel 2–8):
//   ITO kap. 2 (15.831) · SU kap. 3, 4, 5 og 8 (56.272) · Teknologi kap. 6 (7.808) · Programmering kap. 7 (5.682)
export const SUBJECTS: Subject[] = [
  { id: 'prog', name: 'Programmering', ects: 30, chapters: 'Kap. 7 Implementering', reportShare: 5682 / 85593 },
  { id: 'su', name: 'Systemudvikling', ects: 15, chapters: 'Kap. 3 Systemkrav, 4 Scrum, 5 Systemdesign, 8 Test', reportShare: 56272 / 85593 },
  { id: 'ito', name: 'IT- og forretningsudvikling', ects: 10, chapters: 'Kap. 2 IT- og forretningsudvikling', reportShare: 15831 / 85593 },
  { id: 'tek', name: 'Teknologi', ects: 5, chapters: 'Kap. 6 Teknologi', reportShare: 7808 / 85593 },
];

const TOTAL_ECTS = SUBJECTS.reduce((s, x) => s + x.ects, 0);

/** Fagets tilsigtede andel af kortene: gennemsnittet af ECTS-andel og rapport-andel. */
export function targetShare(subject: Subject): number {
  return (subject.ects / TOTAL_ECTS + subject.reportShare) / 2;
}

export const FLASHCARDS: Flashcard[] = [...PROGRAMMERING_CARDS, ...SYSTEMUDVIKLING_CARDS, ...ITO_CARDS, ...TEKNOLOGI_CARDS];

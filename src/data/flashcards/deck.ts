import type { Flashcard, SubjectId } from '../../domain/types';

// Laver kort med et stabilt id ud fra fag + forside, så gemt fremskridt passer,
// selv om kortene flyttes rundt i filen. Ændres forsiden, regnes kortet som nyt.
export function deck(subject: SubjectId, cards: [topic: string, front: string, back: string, accept?: string][]): Flashcard[] {
  return cards.map(([topic, front, back, accept]) => ({ id: `${subject}-${hash(subject + front)}`, subject, topic, front, back, accept }));
}

function hash(s: string): string {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  return (h >>> 0).toString(36);
}

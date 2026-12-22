import type { FlashProgress } from '../app/ProgressStore';
import type { Flashcard, Subject, SubjectId } from './types';

export const PRACTICE_FILTER = 'Øv';

/** Flash cards: valg af fag, emnefilter, bland, vend og "kunne / kunne ikke". */
export class FlashcardSession {
  flipped = false;
  /** Kortenes faste rækkefølge: fag, så emne i den rækkefølge, emnet først optræder i datafilen. */
  private readonly sorted: Flashcard[];

  constructor(
    cards: Flashcard[],
    readonly subjects: Subject[],
    private readonly progress: FlashProgress,
  ) {
    const order = subjects.map(s => s.id);
    const firstSeen = new Map<string, number>();
    cards.forEach((c, i) => { if (!firstSeen.has(c.subject + c.topic)) firstSeen.set(c.subject + c.topic, i); });
    const rank = (c: Flashcard) => firstSeen.get(c.subject + c.topic)!;
    this.sorted = cards.map((c, i) => ({ c, i }))
      .sort((a, b) => order.indexOf(a.c.subject) - order.indexOf(b.c.subject) || rank(a.c) - rank(b.c) || a.i - b.i)
      .map(x => x.c);
  }

  get subject(): 'all' | SubjectId { return this.progress.subject; }
  get filter(): string { return this.progress.topic; }
  get shuffled(): boolean { return this.progress.shuffled; }
  get position(): number { return this.progress.pos; }

  subjectName(id: SubjectId): string { return this.subjects.find(s => s.id === id)!.name; }

  /** Kortene i det valgte fag (eller alle), samlet pr. fag og emne. */
  get deck(): Flashcard[] {
    return this.sorted.filter(c => this.progress.subject === 'all' || c.subject === this.progress.subject);
  }

  /** Emnerne i proceslinjen: "Fag · emne", når alle fag er valgt. */
  stageOf(card: Flashcard): string {
    return this.progress.subject === 'all' ? `${this.short(card.subject)} · ${card.topic}` : card.topic;
  }

  get stages(): string[] {
    return [...new Set(this.deck.map(c => this.stageOf(c)))];
  }

  /** Kortene i den rækkefølge, de vises (filter og evt. blandet). */
  get list(): Flashcard[] {
    const { topic } = this.progress;
    let list = this.deck.filter(c =>
      !topic ? true : topic === PRACTICE_FILTER ? this.progress.marks[c.id] === 0 : this.stageOf(c) === topic);
    if (this.progress.shuffled) list = shuffle(list, this.progress.seed);
    return list;
  }

  get current(): Flashcard | undefined {
    const list = this.list;
    if (!list.length && this.progress.topic) { this.progress.topic = ''; return this.current; }
    this.progress.pos = Math.max(0, Math.min(this.progress.pos, list.length));
    return list[this.progress.pos];
  }

  get finished(): boolean { return this.progress.pos >= this.list.length; }

  mark(id: string): 0 | 1 | undefined { return this.progress.marks[id]; }
  count(subject: 'all' | SubjectId): number { return this.sorted.filter(c => subject === 'all' || c.subject === subject).length; }
  knownCount(cards = this.deck): number { return cards.filter(c => this.progress.marks[c.id] === 1).length; }
  get practiceCount(): number { return this.deck.filter(c => this.progress.marks[c.id] === 0).length; }

  setSubject(subject: 'all' | SubjectId): void {
    this.progress.subject = subject; this.progress.topic = ''; this.progress.pos = 0; this.flipped = false;
  }
  setFilter(topic: string): void { this.progress.topic = topic; this.progress.pos = 0; this.flipped = false; }
  toggleShuffle(): void {
    this.progress.shuffled = !this.progress.shuffled;
    this.progress.seed = (this.progress.seed * 7919 + 13) % 2147483647 || 1;
    this.progress.pos = 0; this.flipped = false;
  }
  flip(): void { this.flipped = !this.flipped; }

  /** Gem svaret og gå videre til næste kort. */
  rate(knew: boolean): void {
    const card = this.current;
    if (!card) return;
    this.progress.marks[card.id] = knew ? 1 : 0;
    // I "Øv"-filteret forsvinder et kort, man nu kan, så positionen bliver stående.
    if (!(this.progress.topic === PRACTICE_FILTER && knew)) this.progress.pos++;
    this.flipped = false;
  }

  next(): void { this.progress.pos = Math.min(this.progress.pos + 1, this.list.length); this.flipped = false; }
  prev(): void { this.progress.pos = Math.max(0, Math.min(this.progress.pos, this.list.length) - 1); this.flipped = false; }
  restart(): void { this.progress.pos = 0; this.flipped = false; }

  goTo(id: string): void {
    if (!this.list.some(c => c.id === id)) this.progress.topic = '';
    this.progress.pos = this.list.findIndex(c => c.id === id);
    this.flipped = false;
  }

  resetMarks(): void {
    for (const c of this.deck) delete this.progress.marks[c.id];
    this.progress.topic = ''; this.progress.pos = 0; this.flipped = false;
  }

  private short(id: SubjectId): string {
    return { prog: 'Prog', su: 'SU', ito: 'ITO', tek: 'Tek' }[id];
  }
}

/** Deterministisk blanding (samme seed giver samme rækkefølge efter genindlæsning). */
function shuffle<T>(items: T[], seed: number): T[] {
  const a = [...items];
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

import type { SqlJsStatic } from 'sql.js';
import type { ProgressStore } from '../../app/ProgressStore';
import type { ProgressLine } from '../ProgressLine';

/** Det, et spil får stillet til rådighed af App. */
export interface ViewContext {
  store: ProgressStore;
  line: ProgressLine;
  /** Fremskridt er ændret: gem og opdatér status. */
  changed(): void;
}

/** Startsiden eller et spil. App viser én ad gangen. */
export interface View {
  readonly id: string;
  readonly name: string;
  readonly root: HTMLElement;
  readonly usesProgressLine: boolean;
  readonly showsSchema: boolean;
  /** Én linje om spillet til startsiden. */
  readonly blurb: string;
  /** Hvor langt man er nået, eller null når spillet ikke har noget at nå. */
  progress(): { done: number; total: number } | null;
  /** Teksten i badget øverst til højre. */
  status(): string;
  show(): void;
  onKey?(ev: KeyboardEvent): void;
  /** Klik i ERD'et indsætter et navn i editoren. */
  insert?(text: string): void;
  /** sql.js er indlæst. */
  ready?(sql: SqlJsStatic): void;
}

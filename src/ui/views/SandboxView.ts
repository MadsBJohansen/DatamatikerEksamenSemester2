import type { SqlJsStatic } from 'sql.js';
import { TrainingDatabase } from '../../db/TrainingDatabase';
import { editorKeys, insertAtCursor, mount, verdict } from '../dom';
import { resultTable } from '../ResultTable';
import template from './sandbox-view.html?raw';
import type { View, ViewContext } from './View';

const DRAFT = '__sandbox';

/** Fri SQL mod én database, der lever, til man nulstiller den. */
export class SandboxView implements View {
  readonly id = 'sandbox';
  readonly name = 'Sandkasse';
  readonly title = 'Sandkasse';
  readonly sign = ';';
  readonly blurb = 'Fri SQL på hele databasen. Prøv dig frem, og nulstil, når du vil.';
  readonly intro = 'Fri SQL mod hele databasen. Ingen opgaver og intet tjek.';
  readonly usesProgressLine = false;
  readonly showsSchema = true;
  readonly root: HTMLElement;

  private readonly ref;
  private sql: SqlJsStatic | null = null;
  private db: TrainingDatabase | null = null;

  constructor(host: HTMLElement, ctx: ViewContext) {
    const m = mount(host, template);
    this.root = m.root;
    this.ref = m.ref;
    const ta = this.ref<HTMLTextAreaElement>('sql');
    ta.value = ctx.store.state.sql.drafts[DRAFT] ?? '';
    ta.addEventListener('input', () => { ctx.store.state.sql.drafts[DRAFT] = ta.value; ctx.store.save(); });
    editorKeys(ta, () => this.run());
    this.ref('run').onclick = () => this.run();
    this.ref('reset').onclick = () => {
      if (!this.sql) return;
      this.db?.close();
      this.db = TrainingDatabase.create(this.sql);
      verdict(this.ref('verdict'), 'info', 'Databasen er nulstillet.');
      this.ref('out').innerHTML = '';
    };
  }

  progress(): null { return null; }
  status(): string { return this.db ? 'Fri SQL' : 'Indlæser SQLite …'; }
  show(): void {}
  insert(text: string): void { insertAtCursor(this.ref<HTMLTextAreaElement>('sql'), text); }

  ready(sql: SqlJsStatic): void {
    this.sql = sql;
    this.db = TrainingDatabase.create(sql);
    this.ref<HTMLButtonElement>('run').disabled = false;
  }

  private run(): void {
    if (!this.db) return;
    const code = this.ref<HTMLTextAreaElement>('sql').value.trim(), v = this.ref('verdict'), out = this.ref('out');
    if (!code) return verdict(v, 'info', 'Skriv en SQL-sætning først.');
    try {
      const r = this.db.run(code);
      verdict(v, 'info', r.columns.length ? 'Kørt.' : `Kørt. ${this.db.rowsModified} række(r) ændret i seneste sætning.`);
      out.innerHTML = r.columns.length ? resultTable(r, 'Resultat') : '';
    } catch (e) {
      verdict(v, 'bad', 'Fejl', (e as Error).message);
      out.innerHTML = '';
    }
  }
}

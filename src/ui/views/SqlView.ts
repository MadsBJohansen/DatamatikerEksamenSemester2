import type { QueryExecResult, SqlJsStatic } from 'sql.js';
import { EXERCISES, LEVELS } from '../../data/exercises';
import { ExerciseGrader } from '../../db/ExerciseGrader';
import type { Exercise } from '../../domain/types';
import { editorKeys, esc, insertAtCursor, mount, verdict } from '../dom';
import { resultTable } from '../ResultTable';
import template from './sql-view.html?raw';
import type { View, ViewContext } from './View';

/** SQL-opgaver med automatisk tjek mod jeres egen database. */
export class SqlView implements View {
  readonly id = 'sql';
  readonly name = 'SQL-træner';
  readonly title = 'SQL-træner';
  readonly sign = 'SELECT';
  readonly blurb = `${EXERCISES.length} opgaver på jeres egen database. Du skriver SQL og får svaret rettet med det samme.`;
  readonly intro = `Opgaver på jeres 9 tabeller fra <span class="mono">createDB.sql</span> med data fra <span class="mono">initData.sql</span> (${EXERCISES.length} opgaver).`;
  readonly usesProgressLine = true;
  readonly showsSchema = true;
  readonly root: HTMLElement;

  private readonly ref;
  private grader: ExerciseGrader | null = null;
  private wanted: QueryExecResult | null = null;

  constructor(host: HTMLElement, private readonly ctx: ViewContext) {
    const m = mount(host, template);
    this.root = m.root;
    this.ref = m.ref;
    const sql = this.ref<HTMLTextAreaElement>('sql');
    editorKeys(sql, () => this.run());
    sql.addEventListener('input', () => { this.saved.drafts[this.current.id] = sql.value; this.ctx.store.save(); });
    this.ref('run').onclick = () => this.run();
    this.ref('hint').onclick = () => this.box('<b>Hint:</b> ' + this.current.hint);
    this.ref('solution').onclick = () => this.box(`<b>Løsning</b> (én af flere mulige):<pre>${esc(this.current.solution)}</pre>`);
    this.ref('expected').onclick = () => {
      this.ref('expout').innerHTML = resultTable(this.wanted, this.current.check ? 'Forventet kontrolresultat' : 'Forventet resultat');
      this.ref('expected').hidden = true;
    };
  }

  private get saved() { return this.ctx.store.state.sql; }

  private get current(): Exercise {
    return EXERCISES.find(e => e.id === this.saved.current) ?? EXERCISES[0];
  }

  progress() { return { done: this.solvedCount, total: EXERCISES.length }; }
  status(): string { return this.grader ? `${this.solvedCount} / ${EXERCISES.length} løst` : 'Indlæser SQLite …'; }

  private get solvedCount(): number { return EXERCISES.filter(e => this.saved.solved.includes(e.id)).length; }

  ready(sql: SqlJsStatic): void {
    this.grader = new ExerciseGrader(sql);
    this.ref<HTMLButtonElement>('run').disabled = false;
  }

  show(): void {
    const e = this.current;
    this.saved.current = e.id;
    this.ref('level').textContent = LEVELS.find(l => l.id === e.level)!.name;
    this.ref('tables').innerHTML = `Tabeller: <span class="mono">${esc(e.tables)}</span>`;
    this.ref('title').textContent = e.title;
    this.ref('task').innerHTML = e.task;
    this.ref<HTMLTextAreaElement>('sql').value = this.saved.drafts[e.id] ?? '';
    this.ref('hintbox').hidden = this.ref('expected').hidden = true;
    verdict(this.ref('verdict'), '');
    this.ref('out').innerHTML = this.ref('expout').innerHTML = '';
    this.renderLine();
  }

  insert(text: string): void { insertAtCursor(this.ref<HTMLTextAreaElement>('sql'), text); }

  private renderLine(): void {
    const solved = this.saved.solved;
    this.ctx.line.render(LEVELS.map(level => {
      const list = EXERCISES.filter(e => e.level === level.id);
      return {
        name: level.name,
        count: `${list.filter(e => solved.includes(e.id)).length}/${list.length}`,
        steps: list.map(e => ({
          key: e.id, text: String(EXERCISES.indexOf(e) + 1), title: e.title,
          state: solved.includes(e.id) ? 'ok' as const : undefined, current: e.id === this.current.id,
        })),
      };
    }), { step: id => { this.saved.current = id; this.ctx.changed(); this.show(); } }, 'Opgaver');
  }

  private box(html: string): void {
    const b = this.ref('hintbox');
    b.hidden = false;
    b.innerHTML = html;
  }

  private run(): void {
    if (!this.grader) return;
    const e = this.current, code = this.ref<HTMLTextAreaElement>('sql').value.trim();
    const out = this.ref('out'), v = this.ref('verdict');
    this.ref('expout').innerHTML = '';
    this.ref('expected').hidden = true;
    if (!code) return verdict(v, 'info', 'Skriv en SQL-sætning først.');
    const g = this.grader.grade(e, code);
    if (g.kind === 'error') { verdict(v, 'bad', 'Fejl i SQL', g.message); out.innerHTML = ''; return; }
    this.wanted = g.wanted;
    out.innerHTML = (g.mine.columns.length ? resultTable(g.mine, 'Dit resultat') : `<p class="cnt">${g.changed} række(r) ændret i seneste sætning.</p>`)
      + (g.check ? resultTable(g.check, `Kontrol <span class="mono">${esc(e.check)}</span>`) : '');
    if (g.correct) {
      if (!this.saved.solved.includes(e.id)) this.saved.solved.push(e.id);
      verdict(v, 'ok', 'Korrekt!', e.check ? 'Databasen ser ud, som den skal.' : 'Resultatet matcher løsningen.');
      this.ctx.changed();
      this.renderLine();
    } else {
      verdict(v, 'bad', 'Ikke helt endnu', g.message);
      this.ref('expected').hidden = false;
    }
  }
}


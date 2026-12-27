import type { SqlJsStatic } from 'sql.js';
import { QUIZ_CATEGORIES } from '../data/quiz';
import { SCHEMA_SQL, TrainingDatabase } from '../db/TrainingDatabase';
import { byId, esc } from '../ui/dom';
import { ProgressLine } from '../ui/ProgressLine';
import { SchemaPanel } from '../ui/SchemaPanel';
import { ThemeToggle } from '../ui/ThemeToggle';
import { FlashcardView } from '../ui/views/FlashcardView';
import { HomeView } from '../ui/views/HomeView';
import { QuizView } from '../ui/views/QuizView';
import { SandboxView } from '../ui/views/SandboxView';
import { SqlView } from '../ui/views/SqlView';
import type { View, ViewContext } from '../ui/views/View';
import { ProgressStore } from './ProgressStore';

/** Samler startsiden, spillene, proceslinjen og ERD'et og skifter mellem dem. */
export class App {
  private readonly views: View[];
  private readonly schema: SchemaPanel;
  private active: View;

  constructor(private readonly store = new ProgressStore()) {
    const line = new ProgressLine(byId('listwrap'), byId('list'), byId<HTMLButtonElement>('arrL'), byId<HTMLButtonElement>('arrR'));
    const ctx: ViewContext = { store, line, changed: () => { store.save(); this.renderChrome(); } };
    const host = byId('views');
    const sql = new SqlView(host, ctx), flash = new FlashcardView(host, ctx), sandbox = new SandboxView(host, ctx);
    const quizzes = QUIZ_CATEGORIES.map(c => new QuizView(host, c, ctx));
    const home = new HomeView(host, [{ name: 'Øvelser', games: [sql, flash, sandbox] }, { name: 'Quiz', games: quizzes }],
      () => store.state.view, id => this.open(id));
    // Fanernes rækkefølge. Sandkassen ligger helt til højre.
    this.views = [home, sql, ...quizzes, flash, sandbox];
    new ThemeToggle(byId('theme'), { get: () => store.state.theme, set: theme => { store.state.theme = theme; store.save(); } });
    byId('home').onclick = () => this.open(home.id);
    this.schema = new SchemaPanel(byId('schema'), text => this.active.insert?.(text));
    byId('ddl').textContent = SCHEMA_SQL;
    byId('tabs').onclick = ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button[data-view]');
      if (b) this.open(b.dataset.view!);
    };
    document.addEventListener('keydown', ev => {
      if ((ev.target as HTMLElement).closest('textarea, input, select') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      this.active.onKey?.(ev);
    });
    this.active = home;
    this.open(home.id);
  }

  open(id: string): void {
    this.active = this.views.find(v => v.id === id) ?? this.views[0];
    const isHome = this.active === this.views[0];
    if (!isHome) this.store.state.view = this.active.id;
    byId('nav').hidden = isHome;      // startsiden viser selv alle spil
    for (const v of this.views) v.root.hidden = v !== this.active;
    const line = byId('listwrap');
    line.hidden = !this.active.usesProgressLine;
    byId('schemaPanel').hidden = !this.active.showsSchema;
    byId('pageTitle').textContent = this.active.title;
    byId('pageIntro').innerHTML = this.active.intro;
    byId('list').scrollLeft = 0;
    this.active.show();
    this.store.save();
    this.renderChrome();
    byId('tabs').querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    scrollTo(0, 0);
  }

  /** sql.js er klar: giv det til fanerne og tegn ERD'et. */
  ready(sql: SqlJsStatic): void {
    for (const v of this.views) v.ready?.(sql);
    const db = TrainingDatabase.create(sql);
    this.schema.render(db);
    db.close();
    this.renderChrome();
  }

  failed(error: unknown): void {
    byId('status').textContent = 'SQLite kunne ikke starte';
    console.error(error);
  }

  private renderChrome(): void {
    byId('tabs').innerHTML = this.views.map(v => {
      const p = v.progress();
      return `<li><button data-view="${v.id}" aria-current="${v === this.active}">${esc(v.name)}${p ? ` <small>${p.done}/${p.total}</small>` : ''}</button></li>`;
    }).join('');
    byId('status').textContent = this.active.status();
  }
}

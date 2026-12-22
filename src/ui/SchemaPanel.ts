import type { TrainingDatabase } from '../db/TrainingDatabase';
import { esc } from './dom';

type Sym = 'one' | 'zeroOne' | 'zeroMany';
interface Relation { child: string; parent: string; col: string; to: string; childSym: Sym; parentSym: Sym }
interface Point { x: number; y: number }

const SYM_NAME: Record<Sym, string> = { one: 'præcis én', zeroOne: 'nul eller én', zeroMany: 'nul eller mange' };
// Tabellernes plads i gitteret (kolonne, række), valgt så ingen linjer krydser hinanden.
const POSITION: Record<string, [number, number]> = {
  customer: [1, 1], zip_code: [2, 1], location: [3, 1], contract: [2, 2], car: [3, 2],
  car_status_log: [4, 2], damage: [1, 3], damage_report: [2, 3], user: [3, 3],
};

/** ERD med crow's foot, tegnet ud fra databasens egne PRAGMA-oplysninger. */
export class SchemaPanel {
  private relations: Relation[] = [];

  constructor(private readonly box: HTMLElement, onInsert: (name: string) => void) {
    new ResizeObserver(() => this.drawRelations()).observe(box);
    box.addEventListener('click', ev => {
      const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-ins]');
      if (el) onInsert(el.dataset.ins!);
    });
  }

  render(db: TrainingDatabase): void {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const q = (sql: string) => db.rows(sql) as any[][];
    const tables = q("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").map(r => String(r[0]));
    this.relations = [];
    const cards = tables.map(t => {
      const cols = q(`PRAGMA table_info(${t})`) as [number, string, string, number, unknown, number][];
      const notNull = Object.fromEntries(cols.map(c => [c[1], !!c[3]]));
      const unique = new Set((q(`PRAGMA index_list(${t})`) as [number, string, number][]).filter(i => i[2])
        .map(i => q(`PRAGMA index_info(${i[1]})`)).filter(c => c.length === 1).map(c => String(c[0][2])));
      const fks: Record<string, string> = {};
      for (const [, , parent, from, to] of q(`PRAGMA foreign_key_list(${t})`) as [number, number, string, string, string][]) {
        fks[from] = parent;
        // barn-siden: UNIQUE giver højst én, ellers mange. Forælder-siden: NOT NULL giver præcis én.
        this.relations.push({ child: t, parent, col: from, to, childSym: unique.has(from) ? 'zeroOne' : 'zeroMany', parentSym: notNull[from] ? 'one' : 'zeroOne' });
      }
      const rows = q(`SELECT COUNT(*) FROM ${t}`)[0][0];
      const pos = POSITION[t];
      return `<div class="t" data-t="${esc(t)}"${pos ? ` style="grid-area:${pos[1]}/${pos[0]}"` : ''}><button class="tn" data-ins="${esc(t)}">${esc(t)}<span>${rows} rækker</span></button>${cols.map(c =>
        `<div class="c" data-ins="${esc(c[1])}"><span>${c[5] ? '<span class="pk">PK </span>' : ''}${fks[c[1]] ? '<span class="fk">FK </span>' : ''}${esc(c[1])}</span><span>${fks[c[1]] ? '→ ' + esc(fks[c[1]]) : esc(c[2].toLowerCase())}</span></div>`).join('')}</div>`;
    }).join('');
    const sample = (k: Sym) => `<svg width="56" height="20" viewBox="0 0 56 20"><g class="rel">${symbol({ x: 4, y: 10 }, { x: 1, y: 0 }, k)}<line x1="4" y1="10" x2="56" y2="10"/></g></svg>`;
    this.box.innerHTML = '<svg class="erd-lines" aria-hidden="true"></svg>' + cards
      + `<div class="legend" style="grid-area:2/1"><b>Crow's foot</b>${(['one', 'zeroOne', 'zeroMany'] as Sym[]).map(k => `<div>${sample(k)}${SYM_NAME[k]}</div>`).join('')}<div>Linje = fremmednøgle (FK)</div></div>`;
    this.drawRelations();
  }

  private drawRelations(): void {
    const svg = this.box.querySelector('.erd-lines');
    if (!svg || !this.box.offsetWidth) return;
    const o = this.box.getBoundingClientRect();
    const rect = (t: string) => {
      const r = this.box.querySelector(`.t[data-t="${t}"]`)!.getBoundingClientRect();
      return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top };
    };
    svg.innerHTML = this.relations.map(rel => {
      const a = rect(rel.child), b = rect(rel.parent);
      const [y1, y2] = [Math.max(a.t, b.t), Math.min(a.b, b.b)];
      const [x1, x2] = [Math.max(a.l, b.l), Math.min(a.r, b.r)];
      let p: Point, q: Point;
      if (y2 - y1 > 30) {               // side om side: vandret linje
        const y = (y1 + Math.min(y2, y1 + 140)) / 2, left = a.r <= b.l;
        p = { x: left ? a.r : a.l, y }; q = { x: left ? b.l : b.r, y };
      } else if (x2 - x1 > 30) {        // over hinanden: lodret linje
        const x = (x1 + x2) / 2, above = a.b <= b.t;
        p = { x, y: above ? a.b : a.t }; q = { x, y: above ? b.t : b.b };
      } else {                          // skråt: fra hjørne til hjørne
        const right = a.r <= b.l, below = a.t >= b.b;
        p = { x: right ? a.r : a.l, y: below ? a.t + 18 : a.b - 18 };
        q = { x: right ? b.l : b.r, y: below ? b.b - 18 : b.t + 18 };
      }
      const len = Math.hypot(q.x - p.x, q.y - p.y), u = { x: (q.x - p.x) / len, y: (q.y - p.y) / len };
      const d = `M${p.x} ${p.y}L${q.x} ${q.y}`;
      const tip = `${rel.child}.${rel.col} → ${rel.parent}.${rel.to}: hver ${rel.child} har ${SYM_NAME[rel.parentSym]} ${rel.parent}; hver ${rel.parent} har ${SYM_NAME[rel.childSym]} ${rel.child}`;
      return `<g><title>${esc(tip)}</title><path class="hit" d="${d}"/><g class="rel"><path d="${d}"/>${symbol(p, u, rel.childSym)}${symbol(q, { x: -u.x, y: -u.y }, rel.parentSym)}</g></g>`;
    }).join('');
  }
}

/** Symbol ved et linjeende. p = punkt på tabellens kant, u = retning væk fra tabellen. */
function symbol(p: Point, u: Point, kind: Sym): string {
  const n = { x: -u.y, y: u.x }, at = (d: number) => ({ x: p.x + u.x * d, y: p.y + u.y * d });
  const line = (a: Point, b: Point) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
  const bar = (d: number) => { const c = at(d); return line({ x: c.x + n.x * 7, y: c.y + n.y * 7 }, { x: c.x - n.x * 7, y: c.y - n.y * 7 }); };
  const ring = (d: number) => { const c = at(d); return `<circle class="dotc" cx="${c.x}" cy="${c.y}" r="5"/>`; };
  const foot = () => { const t = at(14); return line(t, { x: p.x + n.x * 8, y: p.y + n.y * 8 }) + line(t, p) + line(t, { x: p.x - n.x * 8, y: p.y - n.y * 8 }); };
  if (kind === 'one') return bar(8) + bar(14);
  if (kind === 'zeroOne') return bar(8) + ring(19);
  return foot() + ring(20);
}

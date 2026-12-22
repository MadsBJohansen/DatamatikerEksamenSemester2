import type { QueryExecResult } from 'sql.js';
import { esc } from './dom';

const STATUS = ['AVAILABLE', 'RENTED', 'RETURNED', 'UNDER_REPAIR', 'DAMAGED', 'SOLD', 'DISCHARGED'];

/** Et forespørgselsresultat som tabel i samme stil som jeres data-table. Titlen er HTML. */
export function resultTable(r: QueryExecResult | null, titleHtml = ''): string {
  const head = titleHtml ? `<h3>${titleHtml}</h3>` : '';
  if (!r || !r.columns.length) return titleHtml ? `${head}<p class="cnt">Ingen rækker.</p>` : '';
  const numeric = r.columns.map((_, i) => r.values.length > 0 && r.values.every(v => v[i] === null || typeof v[i] === 'number'));
  const cell = (v: unknown, i: number) =>
    v === null ? '<td class="null">NULL</td>'
      : typeof v === 'string' && STATUS.includes(v) ? `<td><span class="badge car-status-${v}">${v}</span></td>`
        : `<td${numeric[i] ? ' class="n"' : ''}>${esc(v)}</td>`;
  return `${head}<div class="scroll"><table class="data-table"><thead><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${
    r.values.map(row => `<tr>${row.map(cell).join('')}</tr>`).join('')}</tbody></table></div><p class="cnt">${r.values.length} række(r)</p>`;
}

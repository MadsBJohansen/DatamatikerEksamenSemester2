import type { QueryExecResult } from 'sql.js';

/** Sammenligner brugerens resultat med løsningens og forklarer forskellen. */
export class ResultComparer {
  /** Tom tekst = ens. Ellers en forklaring til brugeren. */
  static compare(mine: QueryExecResult, wanted: QueryExecResult, ordered: boolean): string {
    if (mine.columns.length !== wanted.columns.length)
      return `Forventet ${wanted.columns.length} kolonne(r), du har ${mine.columns.length}.`;
    if (mine.values.length !== wanted.values.length)
      return `Forventet ${wanted.values.length} række(r), du har ${mine.values.length}.`;
    const a = mine.values.map(ResultComparer.rowKey);
    const b = wanted.values.map(ResultComparer.rowKey);
    if (!ordered) { a.sort(); b.sort(); }
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        if (ordered && [...a].sort().join() === [...b].sort().join()) return 'Rigtige rækker, men forkert rækkefølge. Tjek ORDER BY.';
        return 'Rækkerne indeholder andre værdier end forventet.';
      }
    }
    return '';
  }

  // Tal sammenlignes med 2 decimaler, så 2100 og 2100.00 er ens.
  private static rowKey(row: unknown[]): string {
    return row.map(v => v === null ? '∅'
      : typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(String(v)) ? String(Math.round(Number(v) * 100) / 100)
      : String(v)).join('\u0001');
  }
}

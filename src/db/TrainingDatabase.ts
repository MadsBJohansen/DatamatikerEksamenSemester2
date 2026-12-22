import type { Database, QueryExecResult, SqlJsStatic } from 'sql.js';
import createDb from '../data/sql/createDB.sql?raw';
import initData from '../data/sql/initData.sql?raw';
import training from '../data/sql/training.sql?raw';
import { queryToSqlite, scriptToSqlite } from './SqlDialect';

export const SCHEMA_SQL = createDb;
export const EMPTY: QueryExecResult = { columns: [], values: [] };

const pad = (n: number) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

/**
 * En SQLite-database i hukommelsen med jeres createDB.sql og initData.sql.
 * Hver opgave får sin egen, så en DELETE i én opgave ikke påvirker den næste.
 */
export class TrainingDatabase {
  private constructor(private readonly db: Database) {}

  static create(sql: SqlJsStatic): TrainingDatabase {
    const db = new sql.Database();
    TrainingDatabase.addMySqlFunctions(db);
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec(scriptToSqlite(createDb));
    db.exec(scriptToSqlite(initData));
    db.exec(training);
    return new TrainingDatabase(db);
  }

  /** Kører brugerens SQL (MySQL) og returnerer resultatet af den sidste sætning. */
  run(mysql: string): QueryExecResult {
    const results = this.db.exec(queryToSqlite(mysql));
    return results.length ? results[results.length - 1] : EMPTY;
  }

  /** Antal rækker ændret af den sidste INSERT/UPDATE/DELETE. */
  get rowsModified(): number {
    return this.db.getRowsModified();
  }

  /** Rækker som lister, til metadata som PRAGMA table_info. */
  rows(sql: string): unknown[][] {
    return this.run(sql).values;
  }

  close(): void {
    this.db.close();
  }

  // MySQL-funktioner, som SQLite ikke har.
  private static addMySqlFunctions(db: Database): void {
    const fn = (name: string, f: (...args: never[]) => unknown) => db.create_function(name, f as never);
    const str = (v: unknown) => String(v);
    fn('CHAR_LENGTH', (s: unknown) => (s == null ? null : [...str(s)].length));
    fn('CURDATE', () => today());
    fn('NOW', () => { const d = new Date(); return `${today()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; });
    fn('YEAR', (d: unknown) => (d == null ? null : +str(d).slice(0, 4)));
    fn('MONTH', (d: unknown) => (d == null ? null : +str(d).slice(5, 7)));
    fn('DATEDIFF', (a: unknown, b: unknown) =>
      a == null || b == null ? null : Math.round((Date.parse(str(a).slice(0, 10)) - Date.parse(str(b).slice(0, 10))) / 864e5));
  }
}

// Oversætter MySQL til SQLite, så jeres scripts og jeres egen SQL kan køre i browseren.

/** Til createDB.sql og initData.sql: fjerner DATABASE/USE, udfylder @variabler og retter typer. */
export function scriptToSqlite(sql: string): string {
  const vars: Record<string, string> = {};
  return sql
    .replace(/^\s*(DROP|CREATE)\s+DATABASE[^;]*;|^\s*USE\s+\w+\s*;/gim, '')
    .replace(/SET\s+@(\w+)\s*=\s*('[^']*')\s*;/g, (_m, k: string, v: string) => { vars[k] = v; return ''; })
    .replace(/@(\w+)/g, (m, k: string) => vars[k] ?? m)
    .replace(/\bINT\s+AUTO_INCREMENT\s+PRIMARY\s+KEY/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(/\sYEAR(\s)/g, ' INTEGER$1');
}

const UNIT: Record<string, string> = { DAY: 'days', MONTH: 'months', YEAR: 'years' };

/** Til brugerens SQL: DATE_ADD/DATE_SUB, LAST_INSERT_ID, FOR UPDATE og USE. */
export function queryToSqlite(sql: string): string {
  return sql
    .replace(/^\s*USE\s+\w+\s*;/gim, '')
    .replace(/\bFOR\s+UPDATE\b/gi, '')
    .replace(/LAST_INSERT_ID\(\s*\)/gi, 'last_insert_rowid()')
    .replace(
      /DATE_(ADD|SUB)\(\s*([^,()]+(?:\([^()]*\))?)\s*,\s*INTERVAL\s+([^()]+?|\([^()]*\))\s+(DAY|MONTH|YEAR)\s*\)/gi,
      (_m, op: string, x: string, n: string, u: string) =>
        `date(${x}, '${op.toUpperCase() === 'ADD' ? '+' : '-'}' || (${n}) || ' ${UNIT[u.toUpperCase()]}')`,
    );
}

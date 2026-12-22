import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { EXERCISES, LEVELS } from '../src/data/exercises';
import { ExerciseGrader } from '../src/db/ExerciseGrader';
import { TrainingDatabase } from '../src/db/TrainingDatabase';

let SQL: SqlJsStatic;
beforeAll(async () => { SQL = await initSqlJs(); });

describe('SQL-opgaverne mod jeres createDB.sql og initData.sql', () => {
  it('har unikke id og gyldige niveauer', () => {
    expect(new Set(EXERCISES.map(e => e.id)).size).toBe(EXERCISES.length);
    for (const e of EXERCISES) expect(LEVELS.some(l => l.id === e.level)).toBe(true);
  });

  for (const ex of EXERCISES) {
    it(`${ex.id} ${ex.title}: løsningen er korrekt og giver noget at kigge på`, () => {
      const g = new ExerciseGrader(SQL).grade(ex, ex.solution);
      if (g.kind === 'error') throw new Error(g.message);
      expect(g.correct).toBe(true);
      if (ex.check) {
        // en INSERT/UPDATE/DELETE skal ændre databasen
        const db = TrainingDatabase.create(SQL);
        const before = JSON.stringify(db.run(ex.check).values);
        db.close();
        expect(JSON.stringify(g.check!.values)).not.toBe(before);
      } else {
        const empty = !g.mine.values.length || g.mine.values.every(r => r.every(v => v === null));
        expect(empty).toBe(false);
      }
    });
  }

  it('afviser et forkert svar', () => {
    const ex = EXERCISES.find(e => e.id === 'sql02')!;
    const g = new ExerciseGrader(SQL).grade(ex, 'SELECT first_name FROM customer;');
    expect(g.kind === 'graded' && !g.correct).toBe(true);
  });

  it('fremmednøglen blokerer sletning af en kunde med kontrakter', () => {
    const db = TrainingDatabase.create(SQL);
    expect(() => db.run('DELETE FROM customer WHERE id = 1;')).toThrow();
    db.close();
  });
});

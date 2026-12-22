import type { QueryExecResult, SqlJsStatic } from 'sql.js';
import type { Exercise } from '../domain/types';
import { ResultComparer } from './ResultComparer';
import { TrainingDatabase } from './TrainingDatabase';

export type Grade =
  | { kind: 'error'; message: string }
  | { kind: 'graded'; correct: boolean; message: string; mine: QueryExecResult; check: QueryExecResult | null; wanted: QueryExecResult; changed: number };

/** Retter en opgave: kører brugerens SQL og løsningen i hver sin friske database og sammenligner. */
export class ExerciseGrader {
  constructor(private readonly sql: SqlJsStatic) {}

  grade(exercise: Exercise, userSql: string): Grade {
    const mineDb = TrainingDatabase.create(this.sql);
    const solutionDb = TrainingDatabase.create(this.sql);
    try {
      let mine: QueryExecResult;
      try {
        mine = mineDb.run(userSql);
      } catch (e) {
        return { kind: 'error', message: (e as Error).message };
      }
      const changed = mineDb.rowsModified;
      let wanted = solutionDb.run(exercise.solution);
      let compared = mine;
      let check: QueryExecResult | null = null;
      if (exercise.check) {
        check = compared = mineDb.run(exercise.check);
        wanted = solutionDb.run(exercise.check);
      }
      const message = ResultComparer.compare(compared, wanted, !!exercise.ordered);
      return { kind: 'graded', correct: !message, message, mine, check, wanted, changed };
    } finally {
      mineDb.close();
      solutionDb.close();
    }
  }
}

import initSqlJs from 'sql.js';
import { describe, expect, it } from 'vitest';
import { FLASHCARDS, SUBJECTS, targetShare } from '../src/data/flashcards';
import { CODE_SNIPPETS, QUIZ_CATEGORIES } from '../src/data/quiz';
import { TrainingDatabase } from '../src/db/TrainingDatabase';

describe('quizdata', () => {
  const all = QUIZ_CATEGORIES.flatMap(c => c.questions);

  it('har unikke id og tre forskellige svar pr. spørgsmål', () => {
    expect(new Set(all.map(q => q.id)).size).toBe(all.length);
    for (const q of all) expect(new Set([q.correct, ...q.wrong]).size, q.id).toBe(3);
  });

  it('afslører ikke det rigtige svar på længden', () => {
    for (const c of QUIZ_CATEGORIES) {
      const rank = c.questions.map(q => q.wrong.filter(w => w.length < q.correct.length).length);
      for (const r of [0, 1, 2]) {   // kortest, midterst, længst
        const share = rank.filter(x => x === r).length / rank.length;
        expect(share, `${c.id} plads ${r}`).toBeGreaterThan(0.2);
        expect(share, `${c.id} plads ${r}`).toBeLessThan(0.55);
      }
    }
  });

  it('har et kodeudsnit fra repoet til hvert kodespørgsmål p01–p50', () => {
    for (let i = 1; i <= 50; i++) {
      const id = 'p' + String(i).padStart(2, '0');
      expect(CODE_SNIPPETS[id]?.parts.length, id).toBeGreaterThan(0);
      expect(all.some(q => q.id === id), id).toBe(true);
    }
  });
});

describe('flash cards', () => {
  it('har unikke id og indhold på begge sider', () => {
    expect(new Set(FLASHCARDS.map(c => c.id)).size).toBe(FLASHCARDS.length);
    for (const c of FLASHCARDS) { expect(c.front.trim(), c.id).not.toBe(''); expect(c.back.trim(), c.id).not.toBe(''); }
  });

  it('fordeler kortene som fagets ECTS og plads i rapporten (±1,5 procentpoint)', () => {
    expect(SUBJECTS.reduce((s, x) => s + x.ects, 0)).toBe(60);
    for (const s of SUBJECTS) {
      const share = FLASHCARDS.filter(c => c.subject === s.id).length / FLASHCARDS.length;
      expect(Math.abs(share - targetShare(s)) * 100, s.id).toBeLessThan(1.5);
    }
  });
});

describe('MySQL-oversættelse', () => {
  it('kører CONCAT, DATE_ADD og YEAR på jeres data', async () => {
    const db = TrainingDatabase.create(await initSqlJs());
    const r = db.run("SELECT CONCAT(first_name, ' ', last_name), DATE_ADD('2026-01-31', INTERVAL 1 MONTH), YEAR('2026-05-01') FROM customer WHERE id = 1;");
    expect(r.values[0][0]).toMatch(/ /);
    expect(r.values[0][1]).toBe('2026-03-03');
    expect(r.values[0][2]).toBe(2026);
    db.close();
  });
});

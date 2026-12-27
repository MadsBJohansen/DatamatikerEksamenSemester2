import { describe, expect, it } from 'vitest';
import { ProgressStore } from '../src/app/ProgressStore';
import { FLASHCARDS, SUBJECTS } from '../src/data/flashcards';
import { QUIZ_CATEGORIES } from '../src/data/quiz';
import { FlashcardSession, PRACTICE_FILTER } from '../src/domain/FlashcardSession';
import { QuizSession, WRONG_FILTER } from '../src/domain/QuizSession';

const memory = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };

describe('QuizSession', () => {
  it('gemmer svar, filtrerer forkerte og blander svarene fast', () => {
    const store = new ProgressStore(memory());
    const s = new QuizSession(QUIZ_CATEGORIES[1], store.quiz('su'));
    const q = s.current!;
    expect(s.options(q).filter(o => o.correct)).toHaveLength(1);
    expect(s.options(q)).toEqual(s.options(q));
    expect(s.answer(q, false)).toBe(true);
    expect(s.answer(q, true)).toBe(false);          // kan ikke svare igen
    s.setFilter(WRONG_FILTER);
    expect(s.list.map(x => x.id)).toEqual([q.id]);
  });
});

describe('FlashcardSession', () => {
  it('vælger ét fag eller alle, og "Øv" holder kun dem man ikke kunne', () => {
    const store = new ProgressStore(memory());
    const s = new FlashcardSession(FLASHCARDS, SUBJECTS, store.state.flash);
    expect(s.deck).toHaveLength(FLASHCARDS.length);
    s.setSubject('tek');
    expect(s.deck.every(c => c.subject === 'tek')).toBe(true);
    const first = s.current!;
    s.rate(false);
    s.rate(true);
    s.setFilter(PRACTICE_FILTER);
    expect(s.list.map(c => c.id)).toEqual([first.id]);
    s.rate(true);                                    // nu kan man den: listen bliver tom
    expect(s.finished).toBe(true);
  });

  it('blander deterministisk og overlever genindlæsning', () => {
    const storage = memory();
    const a = new ProgressStore(storage);
    const s = new FlashcardSession(FLASHCARDS, SUBJECTS, a.state.flash);
    s.toggleShuffle();
    const order = s.list.map(c => c.id);
    expect(order).not.toEqual(s.deck.map(c => c.id));
    a.save();
    const b = new FlashcardSession(FLASHCARDS, SUBJECTS, new ProgressStore(storage).state.flash);
    expect(b.list.map(c => c.id)).toEqual(order);
  });
});

describe('ProgressStore', () => {
  it('starter i mørkt tema, husker lyst, og beholder fremskridt fra før temaet fandtes', () => {
    const storage = memory();
    storage.setItem('bilabonnement-eksamenstraening-v1', JSON.stringify({ view: 'su', sql: { solved: ['sql01'] } }));
    const old = new ProgressStore(storage);
    expect(old.state.theme).toBe('dark');
    expect(old.state.sql.solved).toEqual(['sql01']);
    old.state.theme = 'light';
    old.save();
    expect(new ProgressStore(storage).state.theme).toBe('light');
  });
});

import { FLASHCARDS, SUBJECTS } from '../../data/flashcards';
import { FlashcardSession, PRACTICE_FILTER } from '../../domain/FlashcardSession';
import type { SubjectId } from '../../domain/types';
import { AnswerPanel } from '../AnswerPanel';
import { esc, fmt, mount } from '../dom';
import template from './flashcard-view.html?raw';
import type { View, ViewContext } from './View';

/** Flash cards til rapporten og pensum. Ét fag eller alle på én gang. */
export class FlashcardView implements View {
  readonly id = 'flash';
  readonly name = 'Flash cards';
  readonly blurb = 'Skriv svar, og få dem vurderet';
  readonly usesProgressLine = true;
  readonly showsSchema = false;
  readonly root: HTMLElement;

  private readonly ref;
  private readonly session: FlashcardSession;
  private readonly answer: AnswerPanel;

  constructor(host: HTMLElement, private readonly ctx: ViewContext) {
    this.session = new FlashcardSession(FLASHCARDS, SUBJECTS, ctx.store.state.flash);
    const m = mount(host, template);
    this.root = m.root;
    this.ref = m.ref;
    const s = this.session;
    this.ref('subjects').onclick = ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button[data-subject]');
      if (b) { s.setSubject(b.dataset.subject as 'all' | SubjectId); this.ctx.line.resetScroll(); this.update(); }
    };
    this.ref('actions').onclick = ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.action === 'shuffle') s.toggleShuffle();
      else if (b.dataset.action === 'reset') s.resetMarks();
      else s.setFilter(b.dataset.filter ?? '');
      this.update();
    };
    this.ref('card').onclick = () => this.flip();
    const progress = ctx.store.state.flash;
    this.answer = new AnswerPanel(this.ref('answerHost'), {
      cards: FLASHCARDS,
      ai: { get: () => progress.ai, set: on => { progress.ai = on; ctx.store.save(); } },
      onJudged: right => this.suggest(right),
    });
    this.ref('yes').onclick = () => this.rate(true);
    this.ref('no').onclick = () => this.rate(false);
    this.ref('next').onclick = () => { if (s.finished) s.restart(); else s.next(); this.update(); };
    this.ref('prev').onclick = () => { s.prev(); this.update(); };
  }

  progress() { return { done: this.session.knownCount(FLASHCARDS), total: FLASHCARDS.length }; }
  status(): string {
    return `${this.session.knownCount()} af ${this.session.deck.length} kunne`;
  }

  show(): void {
    const s = this.session, card = s.current;
    this.renderSubjects();
    this.renderActions();
    this.renderLine();
    this.answer.show(card, !s.flipped);
    const prev = this.ref<HTMLButtonElement>('prev'), next = this.ref('next');
    if (!card) {
      const list = s.list;
      this.ref('topic').textContent = 'Resultat';
      this.ref('count').textContent = '';
      this.ref('front').innerHTML = `<b>${s.knownCount(list)} / ${list.length}</b> kort kunne du`;
      this.ref('back').hidden = true;
      this.ref('hint').textContent = s.practiceCount ? 'Vælg "Øv dem jeg ikke kunne" for at tage dem igen.' : '';
      this.ref('yes').hidden = this.ref('no').hidden = true;
      prev.disabled = false;
      next.textContent = 'Start forfra';
      return;
    }
    const mark = s.mark(card.id);
    this.ref('topic').textContent = s.subject === 'all' ? `${s.subjectName(card.subject)} · ${card.topic}` : card.topic;
    const filter = s.filter === PRACTICE_FILTER ? 'dem du ikke kunne' : s.filter;
    this.ref('count').textContent = `Kort ${s.position + 1} af ${s.list.length}${filter ? ' i ' + filter : ''}${mark === 1 ? ' · kunne' : mark === 0 ? ' · kunne ikke' : ''}`;
    this.ref('front').innerHTML = fmt(card.front);
    this.ref('back').innerHTML = fmt(card.back);
    this.renderFlip();
    prev.disabled = s.position === 0;
    next.textContent = s.position === s.list.length - 1 ? 'Se resultat' : 'Næste';
  }

  onKey(ev: KeyboardEvent): void {
    if ((ev.target as HTMLElement).closest('button') && (ev.key === ' ' || ev.key === 'Enter')) return;
    const keys: Record<string, () => void> = {
      ' ': () => this.flip(),
      Enter: () => this.flip(),
      '1': () => this.session.flipped && this.rate(false),
      '2': () => this.session.flipped && this.rate(true),
      ArrowRight: () => this.ref('next').click(),
      ArrowLeft: () => { if (this.session.position > 0) this.ref('prev').click(); },
    };
    if (keys[ev.key]) { keys[ev.key](); ev.preventDefault(); }
  }

  private update(): void { this.ctx.changed(); this.show(); }

  private flip(): void {
    if (!this.session.current) return;
    this.session.flip();
    this.renderFlip();
  }

  /** Et svar er vurderet: vend kortet og foreslå Kunne / Kunne ikke. */
  private suggest(right: boolean): void {
    if (!this.session.flipped) this.flip();
    this.ref('yes').classList.toggle('suggested', right);
    this.ref('no').classList.toggle('suggested', !right);
    this.ref(right ? 'yes' : 'no').focus();   // så 1/2 og Enter virker med det samme
  }

  private rate(knew: boolean): void {
    this.session.rate(knew);
    this.update();
  }

  private renderFlip(): void {
    const f = this.session.flipped;
    this.ref('card').classList.toggle('flipped', f);
    this.ref('back').hidden = !f;
    this.ref('hint').textContent = f ? 'Kunne du det? Tast 1 eller 2.' : 'Klik eller tryk mellemrum for at vende kortet';
    this.ref('yes').hidden = this.ref('no').hidden = !f;
    if (!f) for (const b of ['yes', 'no']) this.ref(b).classList.remove('suggested');
  }

  private renderSubjects(): void {
    const s = this.session;
    const chip = (id: 'all' | SubjectId, name: string) =>
      `<button class="chip" data-subject="${id}" aria-pressed="${s.subject === id}">${esc(name)} <small>${s.count(id)}</small></button>`;
    this.ref('subjects').innerHTML = chip('all', 'Alle fag') + SUBJECTS.map(x => chip(x.id, x.name)).join('');
  }

  private renderActions(): void {
    const s = this.session, n = s.practiceCount, on = s.filter === PRACTICE_FILTER;
    this.ref('actions').innerHTML = `<button class="chip" data-action="shuffle" aria-pressed="${s.shuffled}">Bland</button>`
      + (n ? `<button class="chip" data-filter="${on ? '' : PRACTICE_FILTER}" aria-pressed="${on}">Øv dem jeg ikke kunne <small>${n}</small></button>` : '')
      + '<button class="chip" data-action="reset">Nulstil</button>';
  }

  private renderLine(): void {
    const s = this.session, current = s.current, deck = s.deck;
    this.ctx.line.render(s.stages.map(stage => {
      const cards = deck.filter(c => s.stageOf(c) === stage);
      return {
        name: stage,
        count: `${s.knownCount(cards)}/${cards.length}`,
        filter: { key: stage, pressed: s.filter === stage },
        steps: cards.map(c => {
          const m = s.mark(c.id);
          return { key: c.id, text: String(deck.indexOf(c) + 1), title: c.front.replace(/`/g, ''), state: m === 1 ? 'ok' as const : m === 0 ? 'bad' as const : undefined, current: c === current };
        }),
      };
    }), {
      step: id => { s.goTo(id); this.update(); },
      stage: stage => { s.setFilter(stage); this.update(); },
    }, 'Kort');
  }
}

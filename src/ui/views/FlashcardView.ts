import { FLASHCARDS, SUBJECTS, targetShare } from '../../data/flashcards';
import { SemanticScorer } from '../../ai/SemanticScorer';
import { AnswerScorer, withMeaning } from '../../domain/AnswerScorer';
import { FlashcardSession, PRACTICE_FILTER } from '../../domain/FlashcardSession';
import type { SubjectId } from '../../domain/types';
import { esc, fmt, mount } from '../dom';
import template from './flashcard-view.html?raw';
import type { View, ViewContext } from './View';

const pct = (x: number) => `${Math.round(x * 100)} %`;

/** Flash cards til rapporten og pensum. Ét fag eller alle på én gang. */
export class FlashcardView implements View {
  readonly id = 'flash';
  readonly name = 'Flash cards';
  readonly title = 'Flash cards';
  readonly intro = 'Rapporten og pensum for 2. semester. Skriv dit svar og få det vurderet, eller vend kortet direkte. Sig ærligt, om du kunne svaret. Dem du ikke kunne, kan du øve igen.';
  readonly usesProgressLine = true;
  readonly showsSchema = false;
  readonly root: HTMLElement;

  private readonly ref;
  private readonly session: FlashcardSession;
  private readonly scorer = new AnswerScorer(FLASHCARDS);
  private readonly semantic = new SemanticScorer(FLASHCARDS);
  private aiStarted = false;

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
    const answer = this.ref<HTMLTextAreaElement>('answer');
    this.ref('answerForm').onsubmit = ev => { ev.preventDefault(); void this.check(); };
    answer.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); void this.check(); }
    });
    this.ref('ai').onclick = ev => {
      if (!(ev.target as HTMLElement).closest('button')) return;
      ctx.store.state.flash.ai = !ctx.store.state.flash.ai;
      ctx.store.save();
      if (ctx.store.state.flash.ai) void this.startAi();
      else this.renderAi();
    };
    this.ref('yes').onclick = () => this.rate(true);
    this.ref('no').onclick = () => this.rate(false);
    this.ref('next').onclick = () => { if (s.finished) s.restart(); else s.next(); this.update(); };
    this.ref('prev').onclick = () => { s.prev(); this.update(); };
    this.ref('weights').innerHTML = 'Fordeling: gennemsnit af fagets ECTS-andel i 2. delprøve og fagets andel af rapportens kapitler. '
      + SUBJECTS.map(x => `${esc(x.name)} ${x.ects} ECTS, ${pct(x.reportShare)} af rapporten → mål ${pct(targetShare(x))}, ${pct(s.count(x.id) / FLASHCARDS.length)} af kortene`).join(' · ');
  }

  tabCount(): string { return `${this.session.knownCount(FLASHCARDS)}/${FLASHCARDS.length}`; }
  status(): string {
    const deck = this.session.deck;
    return `${this.session.knownCount()} kunne · ${this.session.practiceCount} at øve · ${deck.length} kort`;
  }

  show(): void {
    const s = this.session, card = s.current;
    this.renderSubjects();
    this.renderActions();
    this.renderLine();
    if (!this.aiStarted) {
      this.aiStarted = true;
      if (this.aiOn) void this.startAi();
      else this.renderAi();
    }
    const prev = this.ref<HTMLButtonElement>('prev'), next = this.ref('next');
    if (!card) {
      const list = s.list;
      this.ref('topic').textContent = 'Resultat';
      this.ref('count').textContent = '';
      this.ref('side').textContent = 'Færdig';
      this.ref('front').innerHTML = `<b>${s.knownCount(list)} / ${list.length}</b> kort kunne du`;
      this.ref('back').hidden = true;
      this.ref('hint').textContent = s.practiceCount ? 'Vælg "Øv dem jeg ikke kunne" for at tage dem igen.' : '';
      this.ref('yes').hidden = this.ref('no').hidden = true;
      this.ref('answerForm').hidden = this.ref('ai').hidden = this.ref('score').hidden = true;
      prev.disabled = false;
      next.textContent = 'Start forfra';
      return;
    }
    const mark = s.mark(card.id);
    this.ref('topic').textContent = s.subject === 'all' ? `${s.subjectName(card.subject)} · ${card.topic}` : card.topic;
    const filter = s.filter === PRACTICE_FILTER ? 'dem du ikke kunne' : s.filter;
    this.ref('count').textContent = `Kort ${s.position + 1} af ${s.list.length}${filter ? ' i ' + filter : ''}${mark === 1 ? ' · kunne' : mark === 0 ? ' · kunne ikke' : ''}`;
    this.ref('front').innerHTML = fmt(card.front);
    this.ref('answerForm').hidden = this.ref('ai').hidden = false;
    if (!s.flipped) { this.ref<HTMLTextAreaElement>('answer').value = ''; this.ref('score').hidden = true; }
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

  /** Vurderer det skrevne svar, vender kortet og foreslår Kunne / Kunne ikke. */
  private async check(): Promise<void> {
    const card = this.session.current, text = this.ref<HTMLTextAreaElement>('answer').value.trim();
    if (!card || !text) return;
    const words = this.scorer.score(card, text);
    const check = this.ref<HTMLButtonElement>('check');
    let r = words, meaning: number | null = null;
    if (this.aiOn && this.semantic.ready && !check.disabled) {
      check.disabled = true;
      check.textContent = 'Vurderer …';
      try {
        meaning = this.scorer.addsNothing(card, text) ? 0 : await this.semantic.score(card, text);
        r = withMeaning(words, meaning);
      } catch (e) {
        console.error(e);          // nøgleords-scoren gælder så alene
      } finally {
        check.disabled = false;
        check.textContent = 'Tjek svar';
      }
      if (this.session.current !== card) return;   // man er gået videre imens
    }
    const label = { right: 'Rigtigt', partial: 'Delvist rigtigt', wrong: 'Forkert' }[r.verdict];
    const list = (words: string[]) => words.map(w => `<span>${esc(w)}</span>`).join('');
    const box = this.ref('score');
    box.className = 'score ' + r.verdict;
    box.hidden = false;
    box.innerHTML = `<div class="score-head"><b>${r.percent} %</b> ${label}</div>`
      + `<div class="meter"><i style="width:${r.percent}%"></i></div>`
      + (r.hits.length ? `<p>Ramt: <span class="words hit">${list(r.hits)}</span></p>` : '')
      + (r.misses.length && r.percent < 100 ? `<p>Mangler: <span class="words miss">${list(r.misses.slice(0, 8))}</span></p>` : '')
      + `<p class="note">${meaning === null
        ? 'Spillet sammenligner nøgleord og forstår ikke betydning.'
        : `Betydning ${meaning} % · nøgleord ${words.percent} %. AI'en kan overse et "ikke" og små faktafejl.`} Læs svaret, og vælg selv Kunne eller Kunne ikke.</p>`;
    if (!this.session.flipped) this.flip();
    this.ref('yes').classList.toggle('suggested', r.verdict === 'right');
    this.ref('no').classList.toggle('suggested', r.verdict !== 'right');
    this.ref(r.verdict === 'right' ? 'yes' : 'no').focus();   // så 1/2 og Enter virker med det samme
  }

  private get aiOn(): boolean { return this.ctx.store.state.flash.ai; }

  private async startAi(): Promise<void> {
    this.renderAi('Henter AI-modellen … 0 %');
    try {
      await this.semantic.load(p => { if (this.aiOn) this.renderAi(p < 100 ? `Henter AI-modellen … ${Math.floor(p)} %` : 'Starter AI-modellen …'); });
      this.renderAi();
    } catch (e) {
      console.error(e);
      this.ctx.store.state.flash.ai = false;
      this.renderAi('AI-modellen kunne ikke hentes. Tjek internettet. Nøgleord bruges imens.');
    }
  }

  private renderAi(message = ''): void {
    const on = this.aiOn;
    this.ref('ai').innerHTML = `<button class="chip" type="button" aria-pressed="${on}">AI-vurdering: ${on ? 'til' : 'fra'}</button><span>${message
      || (on ? 'Svaret vurderes også på betydning, ikke kun ord.' : 'Forstår også synonymer. Henter ca. 150 MB første gang og virker derefter offline.')}</span>`;
  }

  private rate(knew: boolean): void {
    this.session.rate(knew);
    this.update();
  }

  private renderFlip(): void {
    const f = this.session.flipped;
    this.ref('card').classList.toggle('flipped', f);
    this.ref('side').textContent = f ? 'Svar' : 'Spørgsmål';
    this.ref('back').hidden = !f;
    this.ref('hint').textContent = f ? 'Kunne du det? Tast 1 eller 2.' : 'Klik eller tryk mellemrum for at vende kortet';
    this.ref('yes').hidden = this.ref('no').hidden = !f;
    if (!f) for (const b of ['yes', 'no']) this.ref(b).classList.remove('suggested');
  }

  private renderSubjects(): void {
    const s = this.session;
    const chip = (id: 'all' | SubjectId, name: string, extra = '') =>
      `<button class="chip" data-subject="${id}" aria-pressed="${s.subject === id}">${esc(name)} <small>${s.count(id)} kort${extra}</small></button>`;
    this.ref('subjects').innerHTML = chip('all', 'Alle fag') + SUBJECTS.map(x => chip(x.id, x.name, ` · ${x.ects} ECTS`)).join('');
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

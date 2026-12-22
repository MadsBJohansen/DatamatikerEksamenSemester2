import { AnswerJudge, type Judgement } from '../ai/AnswerJudge';
import { LanguageModel } from '../ai/LanguageModel';
import type { Flashcard } from '../domain/types';
import template from './answer-panel.html?raw';
import { esc, mount } from './dom';

export interface AnswerPanelOptions {
  cards: Flashcard[];
  /** AI-valget, som huskes mellem besøg. */
  ai: { get(): boolean; set(on: boolean): void };
  /** Svaret er vurderet. */
  onJudged(right: boolean): void;
}

const VERDICT = { right: 'Rigtigt', partial: 'Delvist rigtigt', wrong: 'Forkert' };

/** Feltet, hvor man skriver sit svar og får det vurderet, plus kontakten til AI-vurdering. */
export class AnswerPanel {
  private readonly root: HTMLElement;
  private readonly ref;
  private readonly model = new LanguageModel();
  private readonly judge: AnswerJudge;
  private card: Flashcard | undefined;
  private started = false;

  constructor(host: HTMLElement, private readonly options: AnswerPanelOptions) {
    this.judge = new AnswerJudge(options.cards, this.model);
    const m = mount(host, template);
    this.root = m.root;
    this.ref = m.ref;
    this.ref('answerForm').onsubmit = ev => { ev.preventDefault(); void this.check(); };
    this.ref('answer').addEventListener('keydown', ev => {
      if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); void this.check(); }
    });
    this.ref('ai').onclick = ev => { if ((ev.target as HTMLElement).closest('button')) this.toggleAi(); };
  }

  /** Viser panelet til et kort. Uden kort skjules det. */
  show(card: Flashcard | undefined, clear: boolean): void {
    this.card = card;
    this.root.hidden = !card;
    if (clear) { this.ref<HTMLTextAreaElement>('answer').value = ''; this.ref('score').hidden = true; }
    if (this.started) return;
    this.started = true;
    if (this.options.ai.get()) void this.startAi();
    else this.renderAi();
  }

  private async check(): Promise<void> {
    const card = this.card, text = this.ref<HTMLTextAreaElement>('answer').value.trim();
    const button = this.ref<HTMLButtonElement>('check');
    if (!card || !text || button.disabled) return;
    button.disabled = true;
    button.textContent = 'Vurderer …';
    const result = await this.judge.judge(card, text, this.options.ai.get());
    button.disabled = false;
    button.textContent = 'Tjek svar';
    if (this.card !== card) return;       // man er gået videre imens
    this.renderScore(result);
    this.options.onJudged(result.score.verdict === 'right');
  }

  private renderScore({ score, keywords, meaning }: Judgement): void {
    const list = (words: string[]) => words.map(w => `<span>${esc(w)}</span>`).join('');
    const box = this.ref('score');
    box.className = 'score ' + score.verdict;
    box.hidden = false;
    box.innerHTML = `<div class="score-head"><b>${score.percent} %</b> ${VERDICT[score.verdict]}</div>`
      + `<div class="meter"><i style="width:${score.percent}%"></i></div>`
      + (score.hits.length ? `<p>Ramt: <span class="words hit">${list(score.hits)}</span></p>` : '')
      + (score.misses.length && score.percent < 100 ? `<p>Mangler: <span class="words miss">${list(score.misses.slice(0, 8))}</span></p>` : '')
      + `<p class="note">${meaning === null
        ? 'Spillet sammenligner nøgleord og forstår ikke betydning.'
        : `Betydning ${meaning} % · nøgleord ${keywords} %. AI'en kan overse et "ikke" og små faktafejl.`} Læs svaret, og vælg selv Kunne eller Kunne ikke.</p>`;
  }

  private toggleAi(): void {
    const on = !this.options.ai.get();
    this.options.ai.set(on);
    if (on) void this.startAi();
    else this.renderAi();
  }

  private async startAi(): Promise<void> {
    this.renderAi('Henter AI-modellen … 0 %');
    try {
      await this.model.load(p => { if (this.options.ai.get()) this.renderAi(p < 100 ? `Henter AI-modellen … ${Math.floor(p)} %` : 'Starter AI-modellen …'); });
      this.renderAi();
    } catch (e) {
      console.error(e);
      this.options.ai.set(false);
      this.renderAi('AI-modellen kunne ikke hentes. Tjek internettet. Nøgleord bruges imens.');
    }
  }

  private renderAi(message = ''): void {
    const on = this.options.ai.get();
    this.ref('ai').innerHTML = `<button class="chip" type="button" aria-pressed="${on}">AI-vurdering: ${on ? 'til' : 'fra'}</button><span>${message
      || (on ? 'Svaret vurderes også på betydning, ikke kun ord.' : 'Forstår også synonymer. Henter ca. 165 MB første gang og virker derefter offline.')}</span>`;
  }
}

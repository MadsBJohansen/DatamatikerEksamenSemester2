import { esc } from './dom';

export interface Step {
  key: string;
  /** Tekst i prikken, fx et nummer. */
  text: string;
  /** Tooltip og skærmlæsertekst. */
  title: string;
  state?: 'ok' | 'bad';
  current: boolean;
}

export interface Stage {
  name: string;
  count?: string;
  /** Hvis sat, kan man klikke på emnet for at filtrere. */
  filter?: { key: string; pressed: boolean };
  steps: Step[];
}

export interface ProgressHandlers {
  step(key: string): void;
  stage?(key: string): void;
}

/** Proceslinjen øverst: emner med prikker, ens i alle faner, med pile når den kan scrolles. */
export class ProgressLine {
  private handlers: ProgressHandlers = { step: () => {} };

  constructor(private readonly wrap: HTMLElement, private readonly list: HTMLElement,
    private readonly left: HTMLButtonElement, private readonly right: HTMLButtonElement) {
    list.addEventListener('click', ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.step !== undefined) this.handlers.step(b.dataset.step);
      if (b.dataset.stage !== undefined) this.handlers.stage?.(b.dataset.stage);
    });
    list.addEventListener('scroll', () => this.updateArrows(), { passive: true });
    addEventListener('resize', () => this.updateArrows());
    left.onclick = () => list.scrollBy({ left: -list.clientWidth * 0.7, behavior: 'smooth' });
    right.onclick = () => list.scrollBy({ left: list.clientWidth * 0.7, behavior: 'smooth' });
  }

  set visible(v: boolean) { this.wrap.hidden = !v; }

  render(stages: Stage[], handlers: ProgressHandlers, label: string): void {
    this.handlers = handlers;
    this.list.setAttribute('aria-label', label);
    this.list.innerHTML = '<div class="steps">' + stages.map(s => {
      const count = s.count ? `<small>${esc(s.count)}</small>` : '';
      const name = s.filter
        ? `<button class="stage-name" data-stage="${esc(s.filter.pressed ? '' : s.filter.key)}" aria-pressed="${s.filter.pressed}" title="${s.filter.pressed ? 'Vis alle emner' : 'Kun ' + esc(s.name)}">${esc(s.name)}${count}</button>`
        : `<div class="stage-name">${esc(s.name)}${count}</div>`;
      return `<div class="stage">${name}<div class="stage-dots">${s.steps.map(st =>
        `<button class="step" data-step="${esc(st.key)}" aria-current="${st.current}" title="${esc(st.title)}" aria-label="${esc(st.title)}${st.state === 'ok' ? ' (rigtigt)' : st.state === 'bad' ? ' (forkert)' : ''}"><span class="dot${st.state ? ' ' + st.state : ''}">${esc(st.state === 'ok' ? '✓' : st.state === 'bad' ? '✕' : st.text)}</span></button>`).join('')}</div></div>`;
    }).join('') + '</div>';
    this.list.querySelector('.step[aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    requestAnimationFrame(() => this.updateArrows());
  }

  resetScroll(): void { this.list.scrollLeft = 0; }

  private updateArrows(): void {
    const max = this.list.scrollWidth - this.list.clientWidth;
    this.left.hidden = this.list.scrollLeft <= 2;
    this.right.hidden = this.list.scrollLeft >= max - 2;
  }
}

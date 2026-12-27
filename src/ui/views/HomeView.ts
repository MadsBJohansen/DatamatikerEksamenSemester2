import { esc } from '../dom';
import type { View } from './View';

export interface GameGroup { name: string; games: View[] }

/** Startsiden: vælg et spil. */
export class HomeView implements View {
  readonly id = 'home';
  readonly name = 'Start';
  readonly sign = '';
  readonly blurb = '';
  readonly title = 'Hvad vil du øve?';
  readonly intro = 'Vælg et spil. Dit fremskridt gemmes i browseren, så du kan fortsætte, hvor du slap.';
  readonly usesProgressLine = false;
  readonly showsSchema = false;
  readonly root = document.createElement('div');

  constructor(host: HTMLElement, private readonly groups: GameGroup[], private readonly lastPlayed: () => string, open: (id: string) => void) {
    this.root.className = 'home';
    host.appendChild(this.root);
    this.root.onclick = ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button[data-view]');
      if (b) open(b.dataset.view!);
    };
  }

  progress(): null { return null; }

  status(): string {
    const all = this.groups.flatMap(g => g.games).map(v => v.progress()).filter(p => p !== null);
    return `${all.reduce((n, p) => n + p.done, 0)} af ${all.reduce((n, p) => n + p.total, 0)} klaret`;
  }

  show(): void {
    this.root.innerHTML = this.groups.map(g =>
      `<section><h2>${esc(g.name)}</h2><div class="games">${g.games.map(v => this.game(v)).join('')}</div></section>`).join('');
  }

  private game(v: View): string {
    const p = v.progress();
    return `<button class="game" data-view="${v.id}">`
      + `<span class="game-sign mono" aria-hidden="true">${esc(v.sign)}</span><span class="game-name">${esc(v.name)}</span><span class="game-blurb">${esc(v.blurb)}</span>`
      + (p ? `<span class="meter"><i style="width:${100 * p.done / p.total}%"></i></span><span class="game-count">${p.done} af ${p.total} klaret</span>` : '')
      + (v.id === this.lastPlayed() ? '<span class="badge">Sidst spillet</span>' : '') + '</button>';
  }
}

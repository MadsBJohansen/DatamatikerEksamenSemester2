import { esc } from '../dom';
import type { View } from './View';

/** Startsiden: fortsæt, hvor du slap, eller vælg et spil. */
export class HomeView implements View {
  readonly id = 'home';
  readonly name = 'Alle spil';
  readonly blurb = '';
  readonly usesProgressLine = false;
  readonly showsSchema = false;
  readonly root = document.createElement('div');

  constructor(host: HTMLElement, private readonly games: View[], private readonly lastPlayed: () => string, open: (id: string) => void) {
    this.root.className = 'home';
    host.appendChild(this.root);
    this.root.onclick = ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button[data-view]');
      if (b) open(b.dataset.view!);
    };
  }

  progress(): null { return null; }

  status(): string {
    const all = this.games.map(v => v.progress()).filter(p => p !== null);
    return `${all.reduce((n, p) => n + p.done, 0)} af ${all.reduce((n, p) => n + p.total, 0)} klaret`;
  }

  show(): void {
    const last = this.games.find(v => v.id === this.lastPlayed()), first = this.games[0];
    this.root.innerHTML = `<header><h1>Bilabonnement<br>Eksamenstræning</h1><p>${this.status()}</p>`
      + `<button class="btn" data-view="${(last ?? first).id}">${last ? 'Fortsæt' : 'Start med'} ${esc((last ?? first).name)}</button></header>`
      + `<nav class="panel games" aria-label="Spil">${this.games.map(v => this.game(v)).join('')}</nav>`;
  }

  private game(v: View): string {
    const p = v.progress();
    return `<button class="game" data-view="${v.id}"><span class="game-name">${esc(v.name)}</span>`
      + (p ? `<span class="game-count">${p.done} af ${p.total}</span>` : '')
      + `<span class="game-blurb">${esc(v.blurb)}</span>`
      + (p ? `<span class="meter"><i style="width:${100 * p.done / p.total}%"></i></span>` : '') + '</button>';
  }
}

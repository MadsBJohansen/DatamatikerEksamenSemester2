export type Theme = 'dark' | 'light';

/** Knappen, der skifter mellem mørkt og lyst tema. Farverne ligger i styles/theme.css. */
export class ThemeToggle {
  constructor(private readonly button: HTMLElement, private readonly theme: { get(): Theme; set(theme: Theme): void }) {
    button.onclick = () => { theme.set(theme.get() === 'dark' ? 'light' : 'dark'); this.apply(); };
    this.apply();
  }

  private apply(): void {
    const theme = this.theme.get();
    document.documentElement.dataset.theme = theme;
    this.button.textContent = theme === 'dark' ? 'Lyst tema' : 'Mørkt tema';
  }
}

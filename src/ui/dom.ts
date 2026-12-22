export const esc = (s: unknown): string =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Escaper tekst og gør `kode` i backticks til <code>. */
export const fmt = (s: string): string => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Mangler #${id} i index.html`);
  return el as T;
}

/** Indsætter en HTML-skabelon og returnerer roden plus elementerne med data-ref. */
export function mount(parent: HTMLElement, template: string): { root: HTMLElement; ref: <T extends HTMLElement = HTMLElement>(name: string) => T } {
  const holder = document.createElement('div');
  holder.innerHTML = template.trim();
  const root = holder.firstElementChild as HTMLElement;
  parent.appendChild(root);
  return {
    root,
    ref: <T extends HTMLElement>(name: string) => {
      const el = root.querySelector(`[data-ref="${name}"]`);
      if (!el) throw new Error(`Mangler data-ref="${name}"`);
      return el as T;
    },
  };
}

/** Indsætter tekst ved markøren i en textarea, så fortryd (Ctrl+Z) virker. */
export function insertAtCursor(ta: HTMLTextAreaElement, text: string): void {
  ta.focus();
  const before = ta.value.slice(0, ta.selectionStart);
  const t = (before && !/\s$/.test(before) ? ' ' : '') + text;
  if (!document.execCommand('insertText', false, t)) ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end');
  ta.dispatchEvent(new Event('input'));
}

/** Ctrl/⌘ + Enter kører, Tab indrykker. */
export function editorKeys(ta: HTMLTextAreaElement, run: () => void): void {
  ta.addEventListener('keydown', ev => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') { ev.preventDefault(); run(); }
    if (ev.key === 'Tab' && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey) {
      ev.preventDefault();
      if (!document.execCommand('insertText', false, '    ')) ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end');
    }
  });
}

export function verdict(el: HTMLElement, cls: 'ok' | 'bad' | 'info' | '', text = '', small = ''): void {
  el.className = 'verdict' + (cls ? ' ' + cls : '');
  el.innerHTML = esc(text) + (small ? `<small>${esc(small)}</small>` : '');
}

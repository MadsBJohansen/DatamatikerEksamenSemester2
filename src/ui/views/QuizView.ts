import { CODE_SNIPPETS } from '../../data/quiz';
import { QuizSession, WRONG_FILTER } from '../../domain/QuizSession';
import type { QuizCategory, QuizQuestion } from '../../domain/types';
import { codeBlock } from '../CodeHighlighter';
import { esc, fmt, mount } from '../dom';
import template from './quiz-view.html?raw';
import type { View, ViewContext } from './View';

/** Quiz med tre svarmuligheder. Én instans pr. kategori. */
export class QuizView implements View {
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly sign: string;
  readonly blurb: string;
  readonly intro: string;
  readonly usesProgressLine = true;
  readonly showsSchema = false;
  readonly root: HTMLElement;

  private readonly ref;
  private readonly session: QuizSession;

  constructor(host: HTMLElement, category: QuizCategory, private readonly ctx: ViewContext) {
    this.id = category.id;
    this.name = category.name;
    this.title = 'Quiz: ' + category.name;
    this.sign = category.sign;
    this.blurb = category.intro;
    this.intro = esc(category.intro) + ' Tre svarmuligheder, ét rigtigt.';
    this.session = new QuizSession(category, ctx.store.quiz(category.id));
    const m = mount(host, template);
    this.root = m.root;
    this.ref = m.ref;
    this.ref('opts').onclick = ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('.opt');
      if (b && !b.disabled) this.answer(b.dataset.correct === '1', b);
    };
    this.ref('actions').onclick = ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.action === 'reset') this.session.reset();
      else this.session.setFilter(b.dataset.filter ?? '');
      this.update();
    };
    this.ref('next').onclick = () => { if (this.session.finished) this.session.restart(); else this.session.next(); this.update(); };
    this.ref('prev').onclick = () => { this.session.prev(); this.update(); };
  }

  progress() { return { done: this.session.correctCount, total: this.session.category.questions.length }; }
  status(): string {
    return `${this.session.correctCount} rigtige af ${this.session.answeredCount} besvarede · ${this.session.category.questions.length} spørgsmål`;
  }

  show(): void {
    const s = this.session, q = s.current;
    this.renderLine();
    this.renderActions();
    const opts = this.ref('opts'), code = this.ref('code');
    this.ref('explain').hidden = true;
    if (!q) return this.showResult();
    this.ref('topic').textContent = q.topic;
    const filter = s.filter === WRONG_FILTER ? 'forkert besvarede' : s.filter;
    this.ref('count').textContent = `Spørgsmål ${s.position + 1} af ${s.list.length}${filter ? ' i ' + filter : ''}`;
    this.ref('text').innerHTML = fmt(q.text);
    const snippet = CODE_SNIPPETS[q.id];
    code.hidden = !snippet;
    if (!code.hidden) {
      this.ref('file').textContent = snippet.caption;
      this.ref('src').innerHTML = codeBlock(snippet);
    }
    const answered = s.result(q.id) !== undefined;
    opts.innerHTML = s.options(q).map((o, k) =>
      `<button class="opt" data-correct="${o.correct ? 1 : 0}"${answered ? ' disabled' : ''}><span class="k">${k + 1}</span><span>${fmt(o.text)}</span></button>`).join('');
    if (answered) this.reveal(q, null);
    this.ref<HTMLButtonElement>('prev').disabled = s.position === 0;
    this.ref('next').textContent = s.position === s.list.length - 1 ? 'Se resultat' : 'Næste';
  }

  onKey(ev: KeyboardEvent): void {
    const btns = [...this.ref('opts').querySelectorAll<HTMLButtonElement>('.opt')];
    const b = btns[+ev.key - 1];
    if (/^[1-3]$/.test(ev.key) && b && !b.disabled) { this.answer(b.dataset.correct === '1', b); ev.preventDefault(); }
    if (ev.key === 'Enter' && !(ev.target as HTMLElement).closest('button')) { this.ref('next').click(); ev.preventDefault(); }
  }

  private update(): void { this.ctx.changed(); this.show(); }

  private answer(correct: boolean, picked: HTMLButtonElement): void {
    const q = this.session.current;
    if (!q || !this.session.answer(q, correct)) return;
    this.reveal(q, picked);
    this.ctx.changed();
    this.renderLine();
    this.renderActions();
  }

  private reveal(q: QuizQuestion, picked: HTMLButtonElement | null): void {
    for (const b of this.ref('opts').querySelectorAll<HTMLButtonElement>('.opt')) {
      b.disabled = true;
      if (b.dataset.correct === '1') b.classList.add('right');
      else if (b === picked) b.classList.add('wrong');
    }
    const box = this.ref('explain');
    box.hidden = false;
    box.innerHTML = `<b>${this.session.result(q.id) === 1 ? 'Rigtigt.' : 'Forkert.'}</b> ${fmt(q.explain)}`;
  }

  private showResult(): void {
    const s = this.session, list = s.list;
    const filter = s.filter === WRONG_FILTER ? 'forkert besvarede' : s.filter;
    this.ref('topic').textContent = 'Resultat';
    this.ref('count').textContent = '';
    this.ref('text').textContent = filter ? `Færdig med ${filter}` : 'Færdig med alle spørgsmål';
    this.ref('code').hidden = true;
    this.ref('opts').innerHTML = `<div class="done"><b>${list.filter(q => s.result(q.id) === 1).length} / ${list.length}</b>rigtige svar</div>`;
    this.ref<HTMLButtonElement>('prev').disabled = false;
    this.ref('next').textContent = 'Start forfra';
  }

  private renderActions(): void {
    const wrong = this.session.wrongIds.length, on = this.session.filter === WRONG_FILTER;
    this.ref('actions').innerHTML = (wrong ? `<button class="chip" data-filter="${on ? '' : WRONG_FILTER}" aria-pressed="${on}">Øv forkerte <small>${wrong}</small></button>` : '')
      + '<button class="chip" data-action="reset">Nulstil svar</button>';
  }

  private renderLine(): void {
    const s = this.session, current = s.current, order = s.ordered;
    this.ctx.line.render(s.topics.map(topic => {
      const qs = order.filter(q => q.topic === topic);
      return {
        name: topic,
        count: `${qs.filter(q => s.result(q.id) === 1).length}/${qs.length}`,
        filter: { key: topic, pressed: s.filter === topic },
        steps: qs.map(q => {
          const r = s.result(q.id);
          return { key: q.id, text: String(order.indexOf(q) + 1), title: q.text.replace(/`/g, ''), state: r === 1 ? 'ok' as const : r === 0 ? 'bad' as const : undefined, current: q === current };
        }),
      };
    }), {
      step: id => { s.goTo(id); this.update(); },
      stage: topic => { s.setFilter(topic); this.update(); },
    }, 'Spørgsmål');
  }
}

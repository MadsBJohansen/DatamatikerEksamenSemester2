import type { FeatureExtractionPipeline } from '@huggingface/transformers';
import type { Flashcard } from '../domain/types';

// Oversætter dansk (og 50 andre sprog) til vektorer, hvor tekster med samme betydning ligger tæt.
const MODEL = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';
const RUNTIME = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.0-dev.20260914-8d85527a0/dist/ort-wasm-simd-threaded';
const REFERENCES = 8;

/**
 * Vurderer et svars betydning med en sprogmodel, der kører i browseren.
 * Modellen hentes én gang og gemmes i browserens cache. Intet, man skriver, sendes ud af computeren.
 */
export class SemanticScorer {
  private pipe: FeatureExtractionPipeline | null = null;
  private loading: Promise<void> | null = null;
  private readonly vectors = new Map<string, number[]>();

  constructor(private readonly cards: Flashcard[]) {}

  get ready(): boolean { return this.pipe !== null; }

  load(onProgress: (percent: number) => void): Promise<void> {
    this.loading ??= this.start(onProgress).catch(e => { this.loading = null; throw e; });
    return this.loading;
  }

  private async start(onProgress: (percent: number) => void): Promise<void> {
    const { env, pipeline } = await import('@huggingface/transformers');
    env.allowLocalModels = false;
    env.backends.onnx.wasm!.wasmPaths = { mjs: RUNTIME + '.mjs', wasm: RUNTIME + '.wasm' };
    this.pipe = await pipeline('feature-extraction', MODEL, {
      dtype: 'q8', device: 'wasm',
      progress_callback: p => { if (p.status === 'progress_total') onProgress(p.progress); },
    });
  }

  /** 0–100: hvor tæt svaret er på kortets svar, målt mod hvor tæt det er på tilfældige andre kort. */
  async score(card: Flashcard, answer: string): Promise<number> {
    const step = Math.floor(this.cards.length / REFERENCES);
    const at = this.cards.indexOf(card);
    const others = Array.from({ length: REFERENCES - 1 }, (_, i) => this.cards[(at + (i + 1) * step) % this.cards.length]);
    const [mine, target, ...rest] = await this.embed([answer, card.back, ...others.map(c => c.back)]);
    const base = rest.reduce((sum, v) => sum + dot(mine, v), 0) / rest.length;
    return meaningPercent(dot(mine, target), base);
  }

  private async embed(texts: string[]): Promise<number[][]> {
    const missing = texts.filter(t => !this.vectors.has(t));
    if (missing.length) {
      const out = await this.pipe!(missing.map(t => t.replace(/`/g, '')), { pooling: 'mean', normalize: true });
      (out.tolist() as number[][]).forEach((v, i) => this.vectors.set(missing[i], v));
    }
    return texts.map(t => this.vectors.get(t)!);
  }
}

/**
 * Lighed omsat til procent. Lighed med urelaterede kort giver 0.
 * shortcut: 0.7 er et skøn, ikke målt på rigtige svar. Justér den, hvis scoren er for streng eller for mild.
 */
export function meaningPercent(similarity: number, base: number): number {
  return Math.round(100 * Math.min(1, Math.max(0, (similarity - base) / (0.7 * (1 - base)))));
}

function dot(a: number[], b: number[]): number {
  return a.reduce((sum, x, i) => sum + x * b[i], 0);
}

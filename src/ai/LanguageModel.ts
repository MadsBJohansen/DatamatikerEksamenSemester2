import type { FeatureExtractionPipeline } from '@huggingface/transformers';

// Oversætter dansk (og 50 andre sprog) til vektorer, hvor tekster med samme betydning ligger tæt.
const MODEL = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';
const CDN = 'https://cdn.jsdelivr.net/npm/';
// Skal passe med versionen i package.json. Ny version: regn hashen ud igen (se README).
const LIBRARY = CDN + '@huggingface/transformers@4.3.2/dist/transformers.min.js';
const LIBRARY_HASH = 'sha384-xFDNfwR3J/vPYzGjMr1VSM8LHIcA+ii2Ha4x+6WAuISKpT9I0dxgF/mVQW+I0kSd';
const RUNTIME = CDN + 'onnxruntime-web@1.31.0-dev.20260914-8d85527a0/dist/ort-wasm-simd-threaded.asyncify';

/**
 * Sprogmodellen, der kører i browseren. Bibliotek og model hentes først, når man slår AI til,
 * og gemmes i browserens cache. Intet, man skriver, sendes ud af computeren.
 */
export class LanguageModel {
  private pipe: FeatureExtractionPipeline | null = null;
  private loading: Promise<void> | null = null;
  private readonly vectors = new Map<string, number[]>();

  get ready(): boolean { return this.pipe !== null; }

  load(onProgress: (percent: number) => void): Promise<void> {
    this.loading ??= this.start(onProgress).catch(e => { this.loading = null; throw e; });
    return this.loading;
  }

  /** Én vektor pr. tekst. Tekster, der er set før, genbruges. */
  async embed(texts: string[]): Promise<number[][]> {
    if (!this.pipe) throw new Error('Sprogmodellen er ikke indlæst');
    const missing = texts.filter(t => !this.vectors.has(t));
    if (missing.length) {
      const out = await this.pipe(missing.map(t => t.replace(/`/g, '')), { pooling: 'mean', normalize: true });
      (out.tolist() as number[][]).forEach((v, i) => this.vectors.set(missing[i], v));
    }
    return texts.map(t => this.vectors.get(t)!);
  }

  private async start(onProgress: (percent: number) => void): Promise<void> {
    const { env, pipeline } = await importLibrary();
    env.allowLocalModels = false;
    env.backends.onnx.wasm!.wasmPaths = { mjs: RUNTIME + '.mjs', wasm: RUNTIME + '.wasm' };
    this.pipe = await pipeline('feature-extraction', MODEL, {
      dtype: 'q8', device: 'wasm',
      progress_callback: p => { if (p.status === 'progress_total') onProgress(p.progress); },
    });
  }
}

/** Henter biblioteket via cachen, så det også findes uden internet. Browseren afviser det, hvis hashen ikke passer. */
async function importLibrary(): Promise<typeof import('@huggingface/transformers')> {
  const cache = await globalThis.caches?.open('bilabonnement-ai').catch(() => undefined);
  let response = await cache?.match(LIBRARY);
  if (!response) {
    response = await fetch(LIBRARY, { integrity: LIBRARY_HASH });
    if (!response.ok) throw new Error(`AI-biblioteket svarede ${response.status}`);
    await cache?.put(LIBRARY, response.clone()).catch(() => undefined);
  }
  const url = URL.createObjectURL(new Blob([await response.text()], { type: 'text/javascript' }));
  try { return await import(/* @vite-ignore */ url); } finally { URL.revokeObjectURL(url); }
}

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Hvilke mapper hver mappe i src/ må importere fra. Pilene peger kun nedad: app → ui → ai/db/data → domain.
const ALLOWED: Record<string, string[]> = {
  domain: [],
  data: ['domain'],
  db: ['domain', 'data'],
  ai: ['domain'],
  ui: ['domain', 'data', 'db', 'ai', 'app'],   // app: kun typen ProgressStore i View.ts
  app: ['domain', 'data', 'db', 'ui'],
};

describe('arkitektur', () => {
  it.each(Object.keys(ALLOWED))('%s importerer kun fra de lag, den må', layer => {
    const files = (readdirSync(`src/${layer}`, { recursive: true }) as string[]).filter(f => f.endsWith('.ts'));
    for (const file of files) {
      const depth = file.split(/[\\/]/).length;
      for (const [, path] of readFileSync(`src/${layer}/${file}`, 'utf8').matchAll(/from '((?:\.\.\/)+[^']+)'/g)) {
        const ups = path.split('../').length - 1;
        if (ups < depth) continue;                    // stadig inde i samme lag
        expect(ALLOWED[layer], `${layer}/${file} → ${path}`).toContain(path.replaceAll('../', '').split('/')[0]);
      }
    }
  });
});

it('AI-biblioteket fra CDN er samme version og fil som i node_modules', () => {
  const dir = 'node_modules/@huggingface/transformers/';
  const source = readFileSync('src/ai/LanguageModel.ts', 'utf8');
  const hash = createHash('sha384').update(readFileSync(dir + 'dist/transformers.min.js')).digest('base64');
  expect(source).toContain(`transformers@${JSON.parse(readFileSync(dir + 'package.json', 'utf8')).version}/`);
  expect(source).toContain(`'sha384-${hash}'`);
});

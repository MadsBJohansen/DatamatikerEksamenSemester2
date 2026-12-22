import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Bygger hele træningen til én HTML-fil (dist/Bilabonnement-Eksamenstraening.html),
// som kan åbnes med dobbeltklik uden internet.
export default defineConfig({
  base: './',
  plugins: [fileHeadings(), viteSingleFile(), renameOutput('Bilabonnement-Eksamenstraening.html')],
  // Ikke komprimeret eller omskrevet, så den færdige fil kan læses.
  build: { target: 'esnext', minify: false, assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 5000 },
});

function renameOutput(name: string) {
  return {
    name: 'rename-output',
    enforce: 'post' as const,
    generateBundle(_: unknown, bundle: Record<string, { fileName: string }>) {
      const html = bundle['index.html'];
      if (html) html.fileName = name;
    },
  };
}

/** Skriver filnavnet over hver kildefil i den færdige HTML, så man kan finde rundt i den. */
function fileHeadings() {
  return {
    name: 'file-headings',
    enforce: 'post' as const,
    transform(code: string, id: string) {
      const file = id.match(/\/(src\/.+\.ts)$/)?.[1];
      return file ? { code: `/* ===== ${file} ===== */\n${code}`, map: null } : undefined;
    },
  };
}

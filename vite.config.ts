import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Bygger hele træningen til én HTML-fil (dist/Bilabonnement-Eksamenstraening.html),
// som kan åbnes med dobbeltklik uden internet.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile(), renameOutput('Bilabonnement-Eksamenstraening.html')],
  // Den lille WASM-udgave er nok: modellen kører på CPU, og WebGPU-udgaven er dobbelt så stor.
  resolve: { alias: { 'onnxruntime-web/webgpu': fileURLToPath(new URL('node_modules/onnxruntime-web/dist/ort.wasm.min.mjs', import.meta.url)) } },
  build: { target: 'es2020', assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 5000 },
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

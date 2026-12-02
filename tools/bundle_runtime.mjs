// Bundle local ES modules to one classic script for the self-contained HTML build.
import { build } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const entry = fileURLToPath(new URL('../src/engine_bundle.js', import.meta.url));
const result = await build({
  root,
  configFile: false,
  logLevel: 'silent',
  publicDir: false,
  build: {
    write: false,
    minify: false,
    target: 'es2022',
    lib: { entry, name: 'MYGALRuntime', formats: ['iife'], fileName: 'runtime' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const outputs = (Array.isArray(result) ? result : [result]).flatMap(item => item.output);
if (outputs.length !== 1 || outputs[0].type !== 'chunk' || outputs[0].imports.length || outputs[0].dynamicImports.length) {
  throw new Error('Expected exactly one self-contained runtime chunk');
}
process.stdout.write(outputs[0].code);

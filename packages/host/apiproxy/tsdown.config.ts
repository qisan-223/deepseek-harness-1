import { defineConfig } from 'tsdown'

// Single-package rebuild for @deepseek-ai/dsh-host-apiproxy only:
// repack lib/types/{index,invariant}.js into the lib/{index,invariant}.js
// bundles the package.json "main"/exports actually load.
export default defineConfig({
  entry: ['lib/types/index.js', 'lib/types/invariant.js'],
  outDir: 'lib',
  format: ['esm'],
  platform: 'node',
  target: 'es2024',
  fixedExtension: false,
  dts: false,
  clean: false,
})

import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

// DSH supplies React and calls this factory with its own module loader.
await build({
  absWorkingDir: fileURLToPath(new URL('.', import.meta.url)),
  entryPoints: ['client/entry.js'],
  outfile: 'client.js',
  bundle: true,
  format: 'iife',
  globalName: 'typstComposer',
  platform: 'browser',
  target: 'es2022',
  charset: 'utf8',
  external: ['react', 'react-dom'],
  loader: { '.css': 'text' },
  banner: { js: '// Generated from client/ by npm run build:client.\nwindow.__ModuleLoader__.load({ id: "@local/typst-composer", factory(require) {' },
  footer: { js: 'return typstComposer.default;\n} });' },
});

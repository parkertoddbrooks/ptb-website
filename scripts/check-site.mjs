// One offline entry point for local tests and release checks.
import './dev-kit.mjs';
import { fileURLToPath } from 'node:url';
import { checkGenerated } from './check-generated.mjs';

const count = checkGenerated({
  root: fileURLToPath(new URL('../', import.meta.url)),
  script: 'scripts/build-md.mjs',
  inputs: ['scripts', 'js', 'css', 'media', 'data', 'use', 'mcp/build-index.mjs', 'mcp/site.config.json', 'index.html'],
  outputs: [
    'index.md',
    'llms.txt',
    'colophon.md',
    'index.html',
    'api.json',
    'sitemap.md',
    'skills.md',
    'rss.xml',
    'sitemap.xml',
    'mcp/entries.json',
    'data/connections/claude-opus-5-5/graph.json',
    'data/connections/claude-opus-5-5/playlists.json',
  ],
  inPlace: ['index.html'],
});
console.log(count, 'generated files match the source');

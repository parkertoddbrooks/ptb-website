// One offline entry point for local tests and release checks.
import './dev-kit.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { archive } from './build-pages.mjs';
import { loadSite } from '../mcp/build-index.mjs';
import { fileURLToPath } from 'node:url';
import { checkGenerated } from './check-generated.mjs';
import { checkAiDisclosures } from './check-ai-disclosures.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const { pages, redirects = [], versions = [] } = archive(loadSite());
const files = [
  ...pages.map(p => p.route.slice(1) + 'index.html'),
  ...versions.map(v => v.route.slice(1) + 'index.html'),
  ...redirects.map(r => r.route.slice(1) + 'index.html'),
];
const expected = new Set([
  ...files,
  ...pages.map(p => p.route.slice(1, -1)),
  ...versions.map(v => v.route.slice(1, -1)),
  ...redirects.map(r => r.route.slice(1, -1)),
]);
for (const section of pages.filter(p => !p.entry)) {
  const dir = section.route.slice(1);
  for (const name of readdirSync(root + dir, { recursive: true })) {
    if (!expected.has(dir + name)) throw Error('Orphan archive path: ' + dir + name);
  }
}
const count = checkGenerated({
  root,
  script: 'scripts/build-md.mjs',
  inputs: ['scripts', 'js', 'css', 'media', 'data', 'use', 'mcp/build-index.mjs', 'mcp/site.config.json', 'index.html'],
  outputs: [
    ...files,
    'index.md',
    'llms.txt',
    'colophon.md',
    'connections.md',
    'index.html',
    'api.json',
    'sitemap.md',
    'skills.md',
    'rss.xml',
    'sitemap.xml',
    'mcp/entries.json',
    'mcp/site-shell.json',
    'data/connections-summary.json',
    'data/connections/claude-opus-5-5/graph.json',
    'data/connections/claude-opus-5-5/playlists.json',
  ],
  inPlace: ['index.html'],
});
const mcpCfg = JSON.parse(readFileSync(root + 'mcp/site.config.json', 'utf8'));
const entryIds = new Set(JSON.parse(readFileSync(root + 'mcp/entries.json', 'utf8')).entries.map(e => e.id));
const unknownAnnotations = Object.keys(mcpCfg.agents?.entryAnnotations || {}).filter(id => !entryIds.has(id));
if (unknownAnnotations.length) throw Error('Unknown entryAnnotations IDs: ' + unknownAnnotations.join(', '));
const ai = checkAiDisclosures({
  root,
  html: 'index.html',
  expectedDisclosures: ['playlists', 'playlist-insights', 'connections'],
  guidePaths: ['use/network-graph.md', 'use/playlist-insights.md'],
  scanFiles: ['js/content.js', 'js/ai-disclosure.js', 'colophon.md', 'connections.md', 'index.md', 'llms.txt', 'skills.md', 'api.json', 'sitemap.md'],
});
console.log(count, 'generated files match the source;', ai.disclosures, 'AI disclosures and', ai.guides, 'guides verified');

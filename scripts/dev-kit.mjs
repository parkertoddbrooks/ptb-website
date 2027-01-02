// Verify the installed assets offline. Refresh only from a committed Dev Kit checkout.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assetPathname, hasHtmlAssetRef } from './site-shell.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = [
  'web/generated-files/check-generated.mjs',
  'web/ai-disclosure/check-ai-disclosures.mjs',
  'web/ai-disclosure/ai-disclosure.js',
  'web-mcp/server/agent-surfaces.mjs',
  'web/type-size/type-size.css',
  'web/highlight-to-share/highlight-to-share.js',
  'network-graph/network-graph.js',
  ...['apple/tools/web-player/player/aptik-player', 'web/gallery-badge/gallery-badge',
       'web/infinite-ui/gestures/gestures', 'web/infinite-ui/photo-viewer/photo-viewer',
       'lesa/lesa-orb', 'web/connect-mcp/connect-mcp'].flatMap(name => [name + '.js', name + '.css'])
];
const standaloneOnly = new Set(['js/connect-mcp.js', 'css/connect-mcp.css']);
const [mode = '--check', kit] = process.argv.slice(2);
const write = mode === '--sync';
if ((!write && mode !== '--check') || (write && !kit)) throw Error('Usage: node scripts/dev-kit.mjs [--check [kit] | --sync kit]');
const git = (...args) => execFileSync('git', ['-C', kit, ...args]);
const manifest = root + 'scripts/dev-kit.lock.json';
const lock = write ? { revision: git('rev-parse', 'HEAD').toString().trim(), files: {} }
                   : JSON.parse(readFileSync(manifest));
const html = readFileSync(root + 'index.html', 'utf8');
const shell = write ? null : {"connect": {"css": ["/css/connect-mcp.css?v=7ceb9f11"], "js": ["/js/connect-mcp.js?v=a0a9bc02"]}};
const assets = files.map(source => {
  const tool = source.endsWith('.mjs');
  const kind = extname(source).slice(1);
  const dest = (tool ? 'scripts' : kind) + '/' + basename(source);
  const upstream = kit && git('show', lock.revision + ':' + source);
  const bytes = write ? upstream : readFileSync(root + dest);
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (write) lock.files[source] = hash;
  if (lock.files[source] !== hash || (upstream && !bytes.equals(upstream))) throw Error('Dev Kit copy drift: ' + dest);
  if (tool) return { dest, bytes };
  if (standaloneOnly.has(dest)) {
    if (hasHtmlAssetRef(html, dest)) throw Error('Unexpected home asset link: ' + dest);
    if (!write) {
      const expected = '/' + dest + '?v=' + hash.slice(0, 8);
      if (!(shell.connect?.[kind] || []).includes(expected)) throw Error('Check connect asset link: ' + dest);
      if ((shell.assets?.[kind] || []).some(u => assetPathname(u) === '/' + dest)) throw Error('Unexpected shared shell asset link: ' + dest);
    }
    return { dest, bytes };
  }
  const matches = html.split('"./' + dest);
  if (matches.length !== 2 || (!write && !matches[1].startsWith('?v=' + hash.slice(0, 8) + '"'))) throw Error('Check asset link: ' + dest);
  return { dest, bytes };
});
if (write) {
  for (const { dest, bytes } of assets) writeFileSync(root + dest, bytes);
  writeFileSync(manifest, JSON.stringify(lock, null, 2) + '\n');
  execFileSync(process.execPath, [root + 'scripts/build-md.mjs']);
}
console.log(files.length, 'assets at', lock.revision);

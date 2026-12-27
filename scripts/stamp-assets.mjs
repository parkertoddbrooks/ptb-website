#!/usr/bin/env node
// Stamp each local script and stylesheet link in index.html with a fingerprint of the file,
// e.g. ./js/content.js?v=1a2b3c4d. When a file changes its address changes, so browsers
// (and phones) fetch the new copy instead of reusing a saved one.
//
//   node scripts/stamp-assets.mjs
//
// scripts/build-md.mjs runs this at the end, so running build-md is enough.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const page = path.join(ROOT, 'index.html');
const html = fs.readFileSync(page, 'utf8');

let count = 0;
const out = html.replace(/(\b(?:src|href)=")\.\/((?:js|css)\/[\w.-]+\.(?:js|css))(?:\?v=[0-9a-f]+)?"/g, (whole, attr, rel) => {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) return whole;
  const v = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
  count++;
  return `${attr}./${rel}?v=${v}"`;
});

if (out !== html) fs.writeFileSync(page, out);
console.log(`index.html: ${count} asset links stamped${out !== html ? '' : ' (already current)'}`);

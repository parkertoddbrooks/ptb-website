#!/usr/bin/env node
// MIT License. Copyright (c) 2026 WIP Computer, Inc.
//
// Pre-compute lightweight 5-band EQ envelopes (data/eq/<songId>.json + data/eq/index.json)
// so signed-in Apple Music playback on Parker's own releases gets real audio-synced EQ bars
// despite FairPlay DRM. Zero audio files are stored or redistributed.
//
// Usage:
//   node scripts/build-eq.mjs                                    # build all mapped Bandcamp albums
//   node scripts/build-eq.mjs --file path/to/song.m4a --id 1234  # build one local file by Apple song ID
//   node scripts/build-eq.mjs --force                            # rebuild existing files

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'data', 'eq');
const PREVIEWS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'previews.json'), 'utf8'));

// Parker's own Bandcamp albums mapped to their Apple Music album IDs in data/previews.json.
const BANDCAMP_ALBUMS = [
  { albumId: '966085740', url: 'https://lesblanks.bandcamp.com/album/in-country', name: 'In Country' },
  { albumId: '1473231638', url: 'https://lesblanks.bandcamp.com/album/shoot-the-horse', name: 'Shoot The Horse' },
  { albumId: '1512891230', url: 'https://muso.bandcamp.com/album/starry-ep', name: 'Starry' },
  { albumId: '1513049594', url: 'https://muso.bandcamp.com/album/transmute', name: 'Transmute' },
  { albumId: 'glassell-park-ep', url: 'https://muso.bandcamp.com/album/the-glassell-park-ep', name: 'The Glassell Park EP' },
];

const FPS = 20;
const RATE = 22050;
const N = 1024;
const BANDS = [[30, 120], [120, 400], [400, 1500], [1500, 5000], [5000, 16000]];

// Precompute radix-2 FFT tables (matches levelBars() in js/aptik-player.js)
const bits = Math.log2(N);
const rev = new Uint32Array(N);
const win = new Float32Array(N);
const cos = new Float32Array(N / 2);
const sin = new Float32Array(N / 2);
for (let i = 0; i < N; i++) {
  let r = 0;
  for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
  rev[i] = r;
  win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
}
for (let i = 0; i < N / 2; i++) {
  cos[i] = Math.cos((2 * Math.PI * i) / N);
  sin[i] = -Math.sin((2 * Math.PI * i) / N);
}
const re = new Float32Array(N);
const im = new Float32Array(N);

function bandsAt(pcm, sampleCenter) {
  const s0 = sampleCenter - (N >> 1);
  for (let i = 0; i < N; i++) {
    const j = s0 + i;
    re[rev[i]] = (j >= 0 && j < pcm.length ? pcm[j] : 0) * win[i];
    im[rev[i]] = 0;
  }
  for (let size = 2; size <= N; size <<= 1) {
    const h = size >> 1;
    const step = N / size;
    for (let i = 0; i < N; i += size) {
      for (let j = 0, k = 0; j < h; j++, k += step) {
        const a = i + j;
        const b = a + h;
        const tr = re[b] * cos[k] - im[b] * sin[k];
        const ti = re[b] * sin[k] + im[b] * cos[k];
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
  return BANDS.map(([lo, hi]) => {
    const k0 = Math.max(1, Math.round((lo * N) / RATE));
    const k1 = Math.min(N / 2 - 1, Math.round((hi * N) / RATE));
    let p = 0;
    for (let k = k0; k <= k1; k++) p += re[k] * re[k] + im[k] * im[k];
    return 10 * Math.log10(p / Math.max(1, k1 - k0 + 1) + 1e-12);
  });
}

function decodeToPcm(input) {
  return new Promise((resolve, reject) => {
    const ff = spawn('ffmpeg', ['-v', 'error', '-i', input, '-f', 'f32le', '-ac', '1', '-ar', String(RATE), 'pipe:1'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const chunks = [];
    let err = '';
    ff.stdout.on('data', d => chunks.push(d));
    ff.stderr.on('data', d => { err += d.toString(); });
    ff.on('error', reject);
    ff.on('close', code => {
      if (code !== 0) return reject(new Error(`ffmpeg exited ${code}: ${err.trim()}`));
      const buf = Buffer.concat(chunks);
      const aligned = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength - (buf.byteLength % 4));
      resolve(new Float32Array(aligned));
    });
  });
}

function buildEnvelope(pcm) {
  const dur = pcm.length / RATE;
  const frames = Math.max(1, Math.ceil(dur * FPS));
  const out = new Uint8Array(frames * 5);
  const peak = [-200, -200, -200, -200, -200];
  const floor = [200, 200, 200, 200, 200];
  const dt = 1 / FPS;

  for (let f = 0; f < frames; f++) {
    const center = Math.round(((f + 0.5) / FPS) * RATE);
    const db = bandsAt(pcm, center);
    const top = Math.max(...db);
    for (let b = 0; b < 5; b++) {
      let v = 0;
      if (db[b] > top - 40 && top > -65) {
        peak[b] = Math.max(db[b], peak[b] - 3 * dt);
        floor[b] = Math.min(db[b], floor[b] + 3 * dt);
        v = Math.min(1, Math.max(0, (db[b] - floor[b]) / Math.max(12, peak[b] - floor[b])));
      }
      out[f * 5 + b] = Math.round(v * 255);
    }
  }
  return { fps: FPS, d: Number(dur.toFixed(2)), b: Buffer.from(out).toString('base64') };
}

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
const decodeHtml = s => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function fetchBandcampTracks(url) {
  const html = await (await fetch(url)).text();
  const m = html.match(/data-tralbum="([^"]+)"/);
  if (!m) throw new Error(`No data-tralbum found on ${url}`);
  const data = JSON.parse(decodeHtml(m[1]));
  return (data.trackinfo || []).map(t => ({
    num: t.track_num,
    title: t.title,
    mp3: t.file && t.file['mp3-128'],
  }));
}

function writeIndex() {
  const ids = fs.readdirSync(OUT_DIR)
    .filter(f => /^\d+\.json$/.test(f))
    .map(f => f.replace(/\.json$/, ''))
    .sort();
  fs.writeFileSync(path.join(OUT_DIR, 'index.json'), JSON.stringify(ids) + '\n');
  console.log(`Wrote data/eq/index.json (${ids.length} tracks)`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const argv = process.argv.slice(2);
  const force = argv.includes('--force');
  const arg = k => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : ''; };

  const singleFile = arg('file');
  const singleId = arg('id');
  if (singleFile && singleId) {
    const pcm = await decodeToPcm(singleFile);
    const env = buildEnvelope(pcm);
    const outPath = path.join(OUT_DIR, `${singleId}.json`);
    fs.writeFileSync(outPath, JSON.stringify(env));
    console.log(`Wrote ${path.relative(ROOT, outPath)} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB, ${env.d}s)`);
    writeIndex();
    return;
  }

  let built = 0, skipped = 0;
  for (const album of BANDCAMP_ALBUMS) {
    const amAlbum = PREVIEWS.albums[album.albumId];
    if (!amAlbum || !amAlbum.tracks) { console.warn(`Missing album ${album.albumId} in data/previews.json`); continue; }
    console.log(`\n${album.name} (${album.albumId}) — ${album.url}`);
    const bcTracks = await fetchBandcampTracks(album.url);
    for (let i = 0; i < amAlbum.tracks.length; i++) {
      const amTrack = amAlbum.tracks[i];
      const outPath = path.join(OUT_DIR, `${amTrack.id}.json`);
      if (!force && fs.existsSync(outPath)) { skipped++; continue; }
      const bc = bcTracks.find(t => norm(t.title) === norm(amTrack.name)) || bcTracks[i];
      if (!bc || !bc.mp3) { console.warn(`  SKIP ${amTrack.name} (${amTrack.id}): no Bandcamp mp3`); continue; }
      process.stdout.write(`  ${amTrack.id} ${amTrack.name}... `);
      const pcm = await decodeToPcm(bc.mp3);
      const env = buildEnvelope(pcm);
      fs.writeFileSync(outPath, JSON.stringify(env));
      const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
      console.log(`${kb} KB (${env.d}s)`);
      built++;
    }
  }
  console.log(`\nBuilt ${built}, skipped ${skipped}`);
  writeIndex();
}

main().catch(err => { console.error(err); process.exit(1); });

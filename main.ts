// Ember Court — Lantern Duel: make.fun entry point (Node 22, stdlib only).
// Hands the game in: copies game/ and screenshots/ beside this file to
// /output (MAKEFUN_OUTPUT_DIR stands in outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Local preview: node main.ts --serve  ->  http://127.0.0.1:8123
// Local check:   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const GAME_NAME = 'Ember Court — Lantern Duel';

async function serveLocal(): Promise<void> {
  const { createServer } = await import('node:http');
  const { readFile } = await import('node:fs/promises');
  const gameDir = join(here, 'game');
  const types: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.png': 'image/png',
  };
  createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      const file = normalize(join(gameDir, rel));
      if (!file.startsWith(gameDir)) throw new Error('bad path');
      const data = await readFile(file);
      res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('not found');
    }
  }).listen(8123, '127.0.0.1', () =>
    console.log(GAME_NAME + ' at http://127.0.0.1:8123'));
}

function handIn(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log('dossier.json written to', out);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error('main.ts: no dossier.json written:', err.message);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}

if (process.argv.includes('--serve')) {
  await serveLocal();
} else {
  handIn();
}

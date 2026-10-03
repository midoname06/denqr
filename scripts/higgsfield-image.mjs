#!/usr/bin/env node
/**
 * Genera un'immagine con l'API REST di Higgsfield (non più l'MCP) e la salva
 * in locale. Serve solo in sviluppo, per le foto del sito: non fa parte
 * dell'app e non gira mai nel browser (la chiave resterebbe esposta).
 *
 * Credenziali, da Higgsfield Console (https://console.higgsfield.ai):
 *   HF_API_KEY_ID e HF_API_KEY_SECRET, come variabili d'ambiente oppure nel
 *   file `.env.higgsfield` nella radice del repo (ignorato da git).
 *
 * Uso:
 *   node scripts/higgsfield-image.mjs --prompt "..." --out apps/web/public/x.png \
 *     [--aspect 3:4] [--resolution 1080p] [--model higgsfield-ai/soul/standard]
 *
 * Valori accettati davvero dal server (l'OpenAPI pubblico dice altro):
 * aspect 9:16 16:9 4:3 3:4 1:1 2:3 3:2 · resolution 720p 1080p.
 *
 * Documentazione: https://docs.higgsfield.ai/docs/llms.txt
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

const BASE = 'https://api.higgsfield.ai';
const ROOT = resolve(dirname(new URL(import.meta.url).pathname), '..');

function args() {
  const out = {};
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith('--')) out[a[i].slice(2)] = a[i + 1]?.startsWith('--') ? 'true' : a[++i];
  }
  return out;
}

/** Legge `.env.higgsfield` senza dipendenze: righe CHIAVE=valore. */
function caricaEnvFile() {
  const file = resolve(ROOT, '.env.higgsfield');
  if (!existsSync(file)) return;
  for (const riga of readFileSync(file, 'utf8').split('\n')) {
    const m = riga.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const attendi = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  caricaEnvFile();
  const { HF_API_KEY_ID: id, HF_API_KEY_SECRET: secret } = process.env;
  if (!id || !secret) {
    console.error(
      'Mancano HF_API_KEY_ID e HF_API_KEY_SECRET (variabili d’ambiente o file .env.higgsfield).',
    );
    process.exit(2);
  }
  const p = args();
  if (!p.prompt || !p.out) {
    console.error('Uso: --prompt "..." --out percorso/file.png [--aspect 3:4] [--resolution 1080p] [--model ...]');
    process.exit(2);
  }

  const model = p.model ?? 'higgsfield-ai/soul/standard';
  const auth = { Authorization: `Key ${id}:${secret}` };
  const body = { prompt: p.prompt, aspect_ratio: p.aspect ?? '3:4', resolution: p.resolution ?? '1080p' };

  const invio = await fetch(`${BASE}/${model}`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json', 'Idempotency-Key': randomUUID() },
    body: JSON.stringify(body),
  });
  const richiesta = await invio.json().catch(() => ({}));
  if (!invio.ok) {
    console.error(`Invio rifiutato (${invio.status}):`, JSON.stringify(richiesta));
    process.exit(1);
  }
  console.log(`Richiesta ${richiesta.request_id} — ${richiesta.status}`);

  /* Polling con backoff morbido: 2s, poi fino a 8s, per al massimo ~6 minuti. */
  let stato = richiesta;
  for (let i = 0, attesa = 2000; i < 60; i++, attesa = Math.min(attesa * 1.4, 8000)) {
    if (['completed', 'failed', 'nsfw', 'canceled'].includes(stato.status)) break;
    await attendi(attesa);
    const r = await fetch(richiesta.status_url, { headers: auth });
    stato = await r.json();
    process.stdout.write(`  ${stato.status}\n`);
  }

  if (stato.status !== 'completed') {
    console.error(`Generazione non riuscita: ${stato.status}`, stato.error ?? '');
    process.exit(1);
  }

  const url = stato.images?.[0]?.url;
  if (!url) {
    console.error('Completata ma senza immagine nella risposta:', JSON.stringify(stato));
    process.exit(1);
  }
  const file = await fetch(url);
  const dest = resolve(process.cwd(), p.out);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, Buffer.from(await file.arrayBuffer()));
  console.log(`Salvata in ${dest}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

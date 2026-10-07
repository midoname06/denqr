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
 * Riprendere una richiesta già inviata (es. dopo un errore di rete), senza
 * pagarla una seconda volta:
 *   node scripts/higgsfield-image.mjs --request <request_id> --out file.png
 *
 * Valori accettati davvero dal server (l'OpenAPI pubblico dice altro):
 * aspect 9:16 16:9 4:3 3:4 1:1 2:3 3:2 · resolution 720p 1080p.
 *
 * Documentazione: https://docs.higgsfield.ai/docs/llms.txt
 */
// Ripiego se il DNS di sistema non risolve api.higgsfield.ai (vedi il file).
import './lib/dns-fallback.mjs';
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
  if ((!p.prompt && !p.request) || !p.out) {
    console.error('Uso: --prompt "..." --out percorso/file.png [--aspect 3:4] [--resolution 1080p] [--model ...]');
    console.error('     --request <request_id> --out percorso/file.png   (riprende una richiesta)');
    process.exit(2);
  }

  const model = p.model ?? 'higgsfield-ai/soul/standard';
  const auth = { Authorization: `Key ${id}:${secret}` };

  let requestId = p.request;
  let stato = { status: 'queued' };
  if (!requestId) {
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
    requestId = richiesta.request_id;
    stato = richiesta;
  }
  console.log(`Richiesta ${requestId} — ${stato.status}`);

  /* Lo stato si legge sullo stesso host dell'API: lo `status_url` della
     risposta punta a platform.higgsfield.ai, che non sempre si risolve.
     Gli errori di rete non fanno perdere la richiesta: si ritenta. */
  const urlStato = `${BASE}/requests/${requestId}/status`;
  for (let i = 0, attesa = 2000; i < 80; i++, attesa = Math.min(attesa * 1.4, 8000)) {
    if (['completed', 'failed', 'nsfw', 'canceled'].includes(stato.status)) break;
    await attendi(attesa);
    try {
      const r = await fetch(urlStato, { headers: auth });
      stato = await r.json();
      process.stdout.write(`  ${stato.status}\n`);
    } catch (e) {
      process.stdout.write(`  rete non disponibile, ritento (${e.cause?.code ?? e.message})\n`);
    }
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
  /* Il file sta su una CDN diversa dall'API: se la rete fallisce, l'URL
     resta stampato e si può riprendere con --request senza rigenerare. */
  let dati = null;
  for (let i = 0; i < 5 && !dati; i++) {
    try {
      const file = await fetch(url);
      if (file.ok) dati = Buffer.from(await file.arrayBuffer());
    } catch {
      await attendi(2000);
    }
  }
  if (!dati) {
    console.error(`Immagine pronta ma download non riuscito. Riprova con: --request ${requestId}\n${url}`);
    process.exit(1);
  }
  const dest = resolve(process.cwd(), p.out);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, dati);
  console.log(`Salvata in ${dest}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

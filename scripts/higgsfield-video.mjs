#!/usr/bin/env node
/**
 * Genera un VIDEO con l'API REST di Higgsfield a partire da un'immagine
 * (image-to-video) e lo salva in locale. Come `higgsfield-image.mjs`: serve
 * solo in sviluppo, non gira mai nel browser (la chiave resterebbe esposta).
 *
 * Credenziali: HF_API_KEY_ID e HF_API_KEY_SECRET, nell'ambiente o nel file
 * `.env.higgsfield` (ignorato da git).
 *
 * Uso:
 *   node scripts/higgsfield-video.mjs --image foto.png --prompt "..." --out video.mp4 \
 *     [--duration 5|10] [--model kling-video/v2.5-turbo/pro/image-to-video]
 *
 * Riprendere una richiesta già inviata, senza pagarla due volte:
 *   node scripts/higgsfield-video.mjs --request <request_id> --out video.mp4
 *
 * L'immagine di partenza viene caricata col meccanismo di upload firmato
 * dell'API (`/files/generate-upload-url`): serve un URL pubblico.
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

const TIPI = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

/** Carica un file locale e restituisce l'URL pubblico da passare al modello. */
async function caricaImmagine(percorso, auth) {
  const estensione = percorso.slice(percorso.lastIndexOf('.')).toLowerCase();
  const tipo = TIPI[estensione];
  if (!tipo) throw new Error(`Formato non supportato: ${estensione} (usa png, jpg o webp)`);

  const r = await fetch(`${BASE}/files/generate-upload-url`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ content_type: tipo }),
  });
  const upload = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Upload non autorizzato (${r.status}): ${JSON.stringify(upload)}`);

  // L'URL firmato non vuole le credenziali Higgsfield: solo le sue intestazioni.
  const put = await fetch(upload.upload_url, {
    method: 'PUT',
    headers: upload.upload_headers ?? { 'Content-Type': tipo },
    body: readFileSync(percorso),
  });
  if (!put.ok) throw new Error(`Caricamento del file non riuscito (${put.status})`);
  return upload.public_url;
}

async function main() {
  caricaEnvFile();
  const { HF_API_KEY_ID: id, HF_API_KEY_SECRET: secret } = process.env;
  if (!id || !secret) {
    console.error('Mancano HF_API_KEY_ID e HF_API_KEY_SECRET (variabili d’ambiente o file .env.higgsfield).');
    process.exit(2);
  }
  const p = args();
  if ((!p.request && !(p.image && p.prompt)) || !p.out) {
    console.error('Uso: --image foto.png --prompt "..." --out video.mp4 [--duration 5|10] [--model ...]');
    console.error('     --request <request_id> --out video.mp4   (riprende una richiesta)');
    process.exit(2);
  }

  const model = p.model ?? 'kling-video/v2.5-turbo/pro/image-to-video';
  const auth = { Authorization: `Key ${id}:${secret}` };

  let requestId = p.request;
  let stato = { status: 'queued' };
  if (!requestId) {
    const imageUrl = await caricaImmagine(resolve(process.cwd(), p.image), auth);
    console.log('Immagine caricata.');
    const body = {
      prompt: p.prompt,
      image_url: imageUrl,
      duration: Number(p.duration ?? 5),
      ...(p.negative ? { negative_prompt: p.negative } : {}),
    };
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

  // Un video richiede minuti: polling con attesa che cresce fino a 15 secondi.
  const urlStato = `${BASE}/requests/${requestId}/status`;
  for (let i = 0, attesa = 4000; i < 120; i++, attesa = Math.min(attesa * 1.3, 15000)) {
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
    console.error(`Per riprendere: --request ${requestId}`);
    process.exit(1);
  }

  const url = stato.video?.url;
  if (!url) {
    console.error('Completata ma senza video nella risposta:', JSON.stringify(stato));
    process.exit(1);
  }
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
    console.error(`Video pronto ma download non riuscito. Riprova con: --request ${requestId}\n${url}`);
    process.exit(1);
  }
  const dest = resolve(process.cwd(), p.out);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, dati);
  console.log(`Salvato in ${dest} (${(dati.length / 1e6).toFixed(1)} MB)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

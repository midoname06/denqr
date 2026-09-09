# DenQr — SaaS multi-tenant per QR Code dinamici

Monorepo pnpm/Turborepo. Il frontend (`apps/web`) è la piattaforma FASE 1 con
Design System proprio; questo README copre il **backend** aggiunto sopra di
esso: autenticazione reale, database multi-tenant, motore QR, redirect
dinamico con analytics, entitlement e billing Stripe.

> Stato del progetto: vedi [`STATO.md`](./STATO.md) per cosa è verificato,
> cosa manca e i prossimi passi.

## Struttura

```
apps/
  web/        Next.js 15 (App Router) — marketing, dashboard, builder QR.
              src/app/         rotte (route group (site)/(auth)/dashboard)
              src/views/       componenti di pagina (ex "pages" della FASE 1)
              src/components/  Design System, invariato dalla FASE 1
  api/        Fastify — REST /api/v1, logica di business, webhook Stripe
  redirect/   Fastify — GET /:shortCode, pagine pubbliche, cache Redis
packages/
  core/       Motore QR (encoder, renderer SVG, validazione), registry dei
              tipi a plugin, entitlements, rules engine — zero dipendenze da
              framework, importabile da qualunque app
  db/         Schema Prisma, migrazioni, seed
  cache/      Adapter cache condiviso (Redis con fallback in-memory)
  config/     tsconfig condivisi
infra/
  env.template          Template delle variabili d'ambiente
scripts/
  setup-env.mjs          Genera .env con segreti casuali
```

## Setup

### 1. Dipendenze

```bash
corepack enable
pnpm install
```

### 2. Variabili d'ambiente

```bash
pnpm setup:env
```

Crea `.env` nella root a partire da `infra/env.template`, con `AUTH_SECRET` e
`ANALYTICS_SALT` generati casualmente. Poi compila almeno:

- **`DATABASE_URL`** — Postgres. Opzioni:
  - **Supabase**: usa la stringa *Transaction pooler* (porta 6543) da
    *Project Settings → Database → Connection string*. La connessione
    diretta (porta 5432, `db.<ref>.supabase.co`) è **IPv6-only**: se la tua
    rete non ha IPv6 in uscita non funziona, usa sempre il pooler.
  - **Docker locale**: `postgresql://qrv:qrv@localhost:5432/denqr`
- **`DIRECT_DATABASE_URL`** — connessione diretta, usata solo dalle
  migrazioni Prisma. Su Supabase è la *Direct connection* (porta 5432); se
  non è raggiungibile (IPv6), puoi temporaneamente puntarla anche al pooler.

Il resto ha valori di default sensati per lo sviluppo: cache e mail
funzionano anche senza Redis/SMTP configurati (vedi sotto).

### 3. Database

```bash
pnpm db:migrate   # applica lo schema
pnpm db:seed      # piani, organizzazione demo, 15 QR con eventi di scansione
```

Utente demo dopo il seed: `demo@denqr.it` / `Password123!`

### 4. Avvio

```bash
pnpm dev
```

Avvia `apps/web` (`:3000`, Next.js), `apps/api` (`:4000`) e `apps/redirect`
(`:4001`) in parallelo via Turborepo.

> Nota ambiente locale: se `pnpm` non è sul PATH (solo raggiungibile via
> `corepack pnpm`) e `corepack enable` fallisce per permessi su
> `/usr/local/bin`, esegui i comandi dei singoli pacchetti con
> `corepack pnpm --filter <nome> <script>` invece di affidarti a `turbo`
> (che richiede il binario `pnpm` risolvibile sul PATH).

## Backend "sandbox": funziona anche senza servizi esterni

Ogni integrazione esterna ha un fallback locale, selezionato automaticamente
dalla configurazione — nessun account esterno è obbligatorio per sviluppare:

| Servizio | Con configurazione | Senza (default sviluppo) |
| --- | --- | --- |
| Cache/codeinvalidazione | Redis (`REDIS_URL`) | In-memory sul singolo processo |
| File upload | S3/MinIO (`STORAGE_DRIVER=s3`) | Filesystem locale (`STORAGE_DRIVER=local`) |
| Email transazionali | SMTP (`MAIL_DRIVER=smtp`) | Stampate in console con i link cliccabili |
| Pagamenti | Stripe (`STRIPE_SECRET_KEY`) | `LocalBilling`: i piani si cambiano dalla UI, le quote si applicano comunque |
| Geolocalizzazione IP | GeoLite2 (`GEOIP_MMDB_PATH`) | Campi geografici `null`, il redirect funziona lo stesso |

`GET /health` sull'API riporta quale driver è attivo per ciascuno.

## Motore QR (`packages/core`)

Unica sorgente di verità, usata sia per l'anteprima sia per l'export:

```
encodePayload(type, data)          → contenuto codificato (per tipo, dal registry)
buildMatrix(payload, ecLevel)      → matrice QR reale (libreria `qrcode`)
renderSvg(matrix, design)          → SVG (pattern, occhi, gradiente, logo, cornice)
validateDesign(design, matrix)     → contrasto, quiet zone, logo troppo grande…
```

23 tipi di QR nel registry a plugin (`packages/core/src/registry`): URL,
Text, Email, SMS, Telefono, WhatsApp, WiFi, Posizione, Evento, vCard,
Bitcoin, App Store, Social (Instagram/Facebook/YouTube/TikTok/Pinterest/
LinkedIn/X), Google Review, Google Form, Video, Landing Page, Link Social,
Più Link, File/PDF/Immagine/MP3, Menu, Business Page, Coupon, GS1 Digital
Link. Aggiungere un tipo = aggiungere un file al registry.

**Verificato**: 33 test unitari, incluso un confronto byte-per-byte della
matrice generata con la libreria di riferimento `qrcode` — i codici prodotti
sono realmente scansionabili, non un mock.

```bash
pnpm --filter @qrv/core test
```

## API (`apps/api`)

Fastify + Zod, errori uniformi `{ error: { code, message, details? } }`.

- **Auth**: sessioni opache (token hashato in DB), Argon2id, verifica email,
  reset password, OAuth pronto (Google/GitHub) dietro flag di configurazione
- **QR**: CRUD, cambio destinazione con storico completo (mai sovrascritto),
  editor design, export PNG/SVG/PDF (via `@resvg/resvg-js` + `pdf-lib`),
  duplica/archivia/elimina
- **Entitlements**: `packages/core/src/entitlements.ts` — un solo punto di
  verifica dei permessi di piano, mai `if (plan === 'pro')` nel codice
- **Analytics**: overview, serie temporali, top paesi/città, export CSV
- **Billing**: checkout, portale clienti, webhook Stripe con verifica firma

```bash
pnpm --filter @qrv/api dev        # http://localhost:4000
pnpm --filter @qrv/api typecheck
```

## Redirect (`apps/redirect`)

Servizio dedicato al dominio corto dei QR dinamici:

```
GET /:shortCode
  → cache (Redis/in-memory) → altrimenti Postgres
  → controlli: attivo? finestra data? password? limite scansioni?
  → rules engine (Smart URL: paese, lingua, dispositivo, orario…)
  → redirect 302 — risposta inviata PRIMA di registrare l'evento
  → evento di scansione asincrono (mai un IP grezzo: solo hash pseudonimo)
```

Invalidazione della cache via pub/sub: quando l'API cambia una destinazione,
pubblica sul canale `qr:invalidate` e i nodi redirect scartano la voce in
cache — nessun dato stantìo dopo un aggiornamento.

```bash
pnpm --filter @qrv/redirect dev   # http://localhost:4001
pnpm --filter @qrv/redirect test
```

## Stripe

```bash
pnpm stripe:bootstrap   # crea prodotti/prezzi su Stripe dai piani seminati
stripe listen --forward-to localhost:4000/api/v1/webhooks/stripe
```

Senza `STRIPE_SECRET_KEY` in `.env`, il billing gira in modalità locale: le
quote di piano si applicano comunque, il checkout applica il piano subito
(simulando l'evento `checkout.session.completed`). Lo stato della
sottoscrizione cambia **solo** dal webhook (o dal suo equivalente locale),
mai dal semplice ritorno del browser sulla pagina di successo.

## Comandi utili

```bash
pnpm dev              # tutte le app in sviluppo
pnpm build             # build di produzione
pnpm typecheck         # tsc --noEmit su tutti i pacchetti
pnpm test              # vitest su tutti i pacchetti
pnpm db:studio         # Prisma Studio
pnpm db:reset           # reset del database (⚠️ cancella tutto) + seed
```

## Deploy in produzione (indicazioni)

- **api** e **redirect**: due servizi Node separati (Docker/Fly.io/Railway),
  `redirect` dietro un dominio corto dedicato per un URL breve da stampare
- **web**: build statico/SSR dietro CDN
- **Postgres**: Supabase/Neon/RDS con connection pooling (PgBouncer/Supavisor)
- **Redis**: obbligatorio in produzione multi-processo (Upstash/ElastiCache)
- **Storage**: S3/R2, mai il filesystem locale
- Impostare `NODE_ENV=production`, `STORAGE_DRIVER=s3`, `MAIL_DRIVER=smtp`,
  chiavi Stripe live e `STRIPE_WEBHOOK_SECRET` dell'endpoint di produzione

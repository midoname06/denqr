# Stato del progetto

Aggiornato durante lo sviluppo del backend. Riflette cosa è realmente
verificato in esecuzione contro il database reale (Supabase) e cosa manca.

## ✅ Verificato end-to-end contro il database reale

Database: Supabase (`dyjfgsfujpikyaskjqjt`), region `eu-west-1`, via
connection pooler (Supavisor) — la connessione diretta era IPv6-only e non
raggiungibile da questa rete, si usa quindi sempre il pooler
(`aws-1-eu-west-1.pooler.supabase.com`, porte 6543/5432).

- **Migrazioni**: `prisma migrate dev` ha applicato le 24 tabelle
- **Seed**: 5 piani, 2 organizzazioni, 15 QR Code, 6.608 eventi di scansione
  realistici su 60 giorni
- **Auth reale**: login con `demo@denqr.it` → sessione in DB (token
  hashato) → cookie → `GET /me` restituisce utente, organizzazione,
  entitlements calcolati dal piano vero (Pro dal seed)
- **QR dinamici**: creato un QR reale via API (`POST /qr`) → riga vera in
  `qr_codes` con shortCode univoco → **esportato in PNG** → file scansionabile
  reale (non un mock)
- **Redirect**: `GET /:shortCode` sul servizio `apps/redirect` risolve dal
  database, risponde 302 con la destinazione corretta, registra l'evento di
  scansione (device/OS rilevati da User-Agent reale)
- **Cambio destinazione senza ristampa**: `POST /qr/:id/destination` scrive
  una nuova riga in `qr_destinations` (la precedente diventa `isActive:
  false`, storico intatto) → la scansione successiva sullo **stesso**
  shortCode porta alla nuova destinazione, verificato con un processo
  `redirect` completamente fresco (nessuna cache calda)
- **Analytics**: `GET /analytics/overview` sul QR appena scansionato mostra
  scans/uniqueScans aggiornati e la scansione compare in `recentScans` con
  device/OS corretti
- **Entitlements/quote**: piano Pro → 150 QR dinamici disponibili, 10 usati
  dal seed, correttamente riportato in `quotas.dynamic_qr`
- **Billing locale (senza chiavi Stripe)**: `POST /billing/checkout` con
  `LocalBilling` applica il piano immediatamente (simula l'evento
  `checkout.session.completed`); testato un cambio Pro → Business → Free
  → Pro, ogni volta riflesso subito in `GET /billing`
- **Quota superata → 403**: passato temporaneamente al piano Free (limite 3
  dinamici, 10 già usati dal seed) e la creazione di un nuovo QR dinamico è
  stata rifiutata con `QUOTA_EXCEEDED` e i dettagli corretti (limit/used/
  planCode) — esattamente il comportamento richiesto dal brief per
  l'upgrade flow
- `pnpm --filter @qrv/core test` (33 test) e
  `pnpm --filter @qrv/redirect test` (15 test) passano;
  `typecheck` pulito su **tutti** i pacchetti (`core`, `cache`, `db`, `api`,
  `redirect`, `web`)

## ✅ M1 — Migrazione a Next.js completata

`apps/web` è ora Next.js 15 (App Router), non più Vite + React Router.
Componenti, Design System e comportamento restano quelli della FASE 1 — è
cambiato solo il livello di routing/infrastruttura:

- 22 rotte convertite: 3 gruppi di layout (`(site)`, `(auth)`, `dashboard`),
  15 pagine statiche, 1 rotta dinamica `/genera/[slug]`, 404 personalizzata
- `NavLink` di react-router-dom sostituito da un wrapper compatibile
  (`usePathname` + `next/link`), stessa API (`to`, `end`, `className` come
  funzione) usata in tutto il codice esistente senza riscritture
- Le illustrazioni hero sono passate da import Vite a `public/hero/*.webp`
  (Next.js non necessita di ottimizzazione per asset già ottimizzati)
- **Verificato build di produzione reale** (`next build` + `next start`,
  non solo `next dev`): 20 rotte generate (19 statiche, 1 dinamica),
  tutte le pagine rispondono 200, gli slug/percorsi inesistenti
  correttamente 404
- Verificato visivamente (screenshot) che l'aspetto sia identico alla FASE 1
  su desktop e mobile, inclusa la navigazione client-side (nessun reload
  completo di pagina)
- Due problemi reali di migrazione trovati e corretti, non solo cosmetici:
  1. `QrTypePage` passava componenti-icona Lucide (funzioni) come prop a
     Client Component da un Server Component — non serializzabile
     attraverso il confine RSC. Risolto rendendo `QrTypePage` un Client
     Component come le altre pagine (coerente con l'intero frontend, che è
     un'app fortemente interattiva lato client)
  2. Next.js assumeva erroneamente `src/app` per la sola presenza di una
     cartella `src/`, generando percorsi relativi rotti nei tipi
     autogenerati. Risolto spostando `app/` dentro `src/app/`
     (la struttura idiomatica quando esiste già un `src/`)
  3. `src/pages/` collideva con la convenzione legacy Pages Router di
     Next.js (ogni file veniva trattato come una rotta); rinominata in
     `src/views/` e aggiornati i 19 file che la importavano

## 🚧 Non ancora iniziato

- Integrazione frontend ↔ API reale (`apps/web/src/services/*.ts` parla
  ancora coi dati mock della FASE 1 — l'API è pronta e verificata, manca
  il collegamento: login/dashboard/QR builder devono chiamare `apps/api`
  invece dei mock)
- **M7**: pagine pubbliche ospitate per i tipi "hosted" (vCard, Link
  Social, Più Link, File, Menu, Business Page, Coupon) — il redirect oggi
  risponde con un placeholder per questi tipi
- Worker di rollup analytics separato (oggi il rollup giornaliero è scritto
  in linea da `apps/redirect` a ogni scansione: funziona ma andrebbe
  spostato su una coda per volumi alti)
- Team/inviti, cartelle-figlie, template condivisi (tabelle pronte, rotte
  minime)
- Integration test con Testcontainers, E2E Playwright
- OpenAPI pubblicata su `/api/v1/docs`
- Bootstrap Stripe reale (`pnpm stripe:bootstrap`) e test dei webhook con
  firma vera — oggi verificato solo il percorso `LocalBilling`

## Note tecniche per chi riparte da qui

- `packages/db/.env` è un **symlink** al `.env` della root (Prisma CLI
  cerca `.env` nella cartella dello schema, non nella root del monorepo)
- Redis non è configurato in locale: cache in-memory, **isolata per
  processo**. Questo significa che l'invalidazione pub/sub fra `api` e
  `redirect` non attraversa i processi finché non si aggiunge Redis — in
  sviluppo locale senza Redis, un cambio destinazione si propaga al
  redirect entro il TTL della cache (300s) o al riavvio del processo, non
  istantaneamente. Con Redis configurato (produzione, o in locale se
  installato) l'invalidazione è immediata, come da progetto.

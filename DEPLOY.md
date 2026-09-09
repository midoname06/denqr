# Deploy su Cloudflare + Supabase

Guida pratica per il deploy di produzione. Tutto quello descritto qui è
stato **testato dal vivo** in questa sessione (build Docker eseguite e
avviate contro il vero database Supabase, build Next.js→Cloudflare Worker
eseguita e servita localmente con `wrangler dev`), tranne la parte
**Cloudflare Containers**, marcata esplicitamente sotto perché il prodotto è
recente e la sintassi di `wrangler.jsonc` potrebbe essere lievemente cambiata
rispetto a quando questi file sono stati scritti — se qualcosa non
corrisponde, i Dockerfile restano comunque validi su qualsiasi host
(Fly.io, Railway, Render…) senza modifiche.

## 0. Cosa serve prima di iniziare

- Un account Cloudflare con **Workers Paid** attivo (5$/mese minimo — serve
  per Containers; Pages/Workers "puri" sono gratis)
- Il progetto Supabase già collegato (`.env` in radice, già configurato e
  verificato in questa sessione)
- Un account **Resend** (gratis, 3000 email/mese) per l'invio email reale
- Due domini registrati e collegati a Cloudflare (dominio principale +
  dominio corto per i redirect)

## 1. Dominio → Cloudflare DNS

1. Aggiungi entrambi i domini in Cloudflare (Websites → Add a site)
2. Cambia i nameserver dal registrar a quelli che Cloudflare indica
3. Non serve altro qui: i record DNS li crea automaticamente il deploy dei
   Worker quando colleghi un dominio custom (Workers & Pages → il tuo
   Worker → Settings → Domains & Routes)

## 2. Email — Resend via SMTP (zero codice nuovo)

`apps/api` supporta già SMTP (`apps/api/src/adapters/mail.ts`), e Resend
espone un endpoint SMTP compatibile — basta configurare le variabili, non
serve scrivere un adapter dedicato:

```
MAIL_DRIVER=smtp
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_USER=resend
SMTP_PASSWORD=<la tua Resend API key>
SMTP_SECURE=false
MAIL_FROM="DenQr <no-reply@tuodominio.it>"
```

Su Resend devi anche verificare il dominio mittente (Resend → Domains →
Add Domain → aggiunge i record DNS che, essendo già su Cloudflare, importi
in un click).

## 3. Storage file — Cloudflare R2 (zero codice nuovo)

R2 è compatibile S3: l'adapter `S3Storage` già scritto funziona senza
modifiche.

1. Cloudflare Dashboard → R2 → crea un bucket (es. `denqr`)
2. R2 → Manage API tokens → crea un token con permessi Object Read & Write
3. Configura:

```
STORAGE_DRIVER=s3
S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=denqr
S3_ACCESS_KEY_ID=<dal token R2>
S3_SECRET_ACCESS_KEY=<dal token R2>
S3_FORCE_PATH_STYLE=true
```

## 4. Database — Supabase (già fatto, nessuna azione)

`DATABASE_URL`/`DIRECT_DATABASE_URL` sono già configurate e verificate in
questa sessione contro il pooler Supabase (`aws-1-eu-west-1.pooler.supabase.com`,
`connection_limit=10`). Non toccare.

## 5. `apps/web` → Cloudflare Pages/Workers (Next.js)

**Testato**: `next build` e il bundle OpenNext hanno prodotto un Worker
funzionante, verificato localmente con `wrangler dev` su tutte le rotte
principali (`/`, `/prezzi`, `/login`, `/genera/sito-web`).

```bash
cd apps/web
pnpm install
pnpm cf:deploy       # build + wrangler deploy
```

Prima del primo deploy, aggiorna in `apps/web/wrangler.jsonc` i due URL
sotto `vars` con i domini reali (`NEXT_PUBLIC_API_URL`,
`NEXT_PUBLIC_REDIRECT_URL`), poi in Cloudflare Dashboard → il Worker
`denqr-web` → Settings → Domains & Routes, collega `app.tuodominio.it`
(o il dominio nudo).

## 6. `apps/api` e `apps/redirect` → Cloudflare Containers

**Non testato dal vivo** (richiede un account Cloudflare con Containers
attivo, non disponibile in questa sessione) — verifica la sintassi contro
https://developers.cloudflare.com/containers/ prima di lanciare il deploy.
I Dockerfile sotto invece **sono stati buildati e avviati con successo**
contro il vero Supabase in questa sessione.

```bash
cd apps/api
pnpm install
pnpm cf:deploy        # legge apps/api/wrangler.jsonc + Dockerfile
```

```bash
cd apps/redirect
pnpm install
pnpm cf:deploy
```

Dopo il deploy, imposta le variabili d'ambiente/secret sul Worker (non nel
`wrangler.jsonc`, per non committare segreti):

```bash
cd apps/api
npx wrangler secret put DATABASE_URL
npx wrangler secret put DIRECT_DATABASE_URL
npx wrangler secret put AUTH_SECRET
npx wrangler secret put ANALYTICS_SALT
npx wrangler secret put SMTP_PASSWORD
npx wrangler secret put S3_SECRET_ACCESS_KEY
npx wrangler secret put APP_URL          # https://app.tuodominio.it
npx wrangler secret put API_URL          # https://api.tuodominio.it
npx wrangler secret put REDIRECT_URL     # https://tuodominiocorto.it
# ripeti per S3_ACCESS_KEY_ID, S3_ENDPOINT, S3_BUCKET, S3_REGION,
# SMTP_HOST, SMTP_USER, MAIL_FROM, MAIL_DRIVER=smtp, STORAGE_DRIVER=s3
```

Stessa cosa per `apps/redirect` (gli stessi `DATABASE_URL`, `REDIRECT_URL`;
non serve MAIL/STORAGE lì, il redirect non li usa).

Poi collega i domini: Worker `denqr-api` → `api.tuodominio.it`, Worker
`denqr-redirect` → il dominio corto.

### Piano B, se Containers dà problemi domani

I Dockerfile sono standard e portabili: `docker build -f apps/api/Dockerfile .`
dalla radice del repo funziona su Fly.io, Railway o Render senza modifiche.
Comando di verifica rapida (fatto in questa sessione, esito positivo):

```bash
docker build -f apps/api/Dockerfile -t qrv-api .
docker run --env-file .env -p 4000:4000 qrv-api
curl http://localhost:4000/health
```

## 7. Redis (facoltativo, consigliato appena c'è traffico reale)

Oggi cache/pub-sub usano un fallback in-memory (isolato per processo — vedi
`STATO.md`). Per l'invalidazione cross-processo in produzione: Upstash
(free tier) → copia la connection string in `REDIS_URL` sia su `apps/api`
che su `apps/redirect`.

## 8. Checklist finale prima di aprire il sito

- [ ] `curl https://api.tuodominio.it/health` → `{"status":"ok",...}`
- [ ] `curl https://tuodominiocorto.it/health` → `{"status":"ok",...}`
- [ ] `https://app.tuodominio.it` carica la home
- [ ] Registrazione reale → email di verifica arriva davvero (controlla
      anche spam la prima volta)
- [ ] Crea un QR dinamico, scansionalo con il telefono
- [ ] `APP_URL`/`API_URL`/`REDIRECT_URL` puntano tutti ai domini reali (non
      più `localhost`) — altrimenti CORS e i link nelle email restano rotti

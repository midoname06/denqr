import { LegalPage } from '@/components/legal/LegalPage';

const API = 'https://api.denqr.com';

function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-input bg-navy-900 p-4 text-label leading-relaxed text-white">
      <code>{children}</code>
    </pre>
  );
}

function Endpoint({ metodo, path, testo }: { metodo: string; path: string; testo: string }) {
  return (
    <li>
      <code className="font-mono text-label font-bold text-ink">
        {metodo} {/* "/" separato: Google prendeva "/qr/:id" per un link e lo segnava 404 */}
        {path.startsWith('/') ? <>{'/'}{path.slice(1)}</> : path}
      </code>{' '}
      <span className="text-ink-muted">— {testo}</span>
    </li>
  );
}

/** Documentazione pubblica dell'API per gli sviluppatori. */
export function SviluppatoriDocsPage() {
  return (
    <LegalPage eyebrow="Sviluppatori" title="API DenQr" updated="18 settembre 2026">
      <p>
        L’API REST di DenQr fa tutto quello che fa la dashboard: creare QR Code statici e dinamici, cambiare
        la destinazione di un dinamico senza ristampare, leggere le statistiche, ricevere le scansioni in tempo
        reale via webhook. Base URL: <code>{API}/api/v1</code>. Tutte le risposte sono JSON.
      </p>
      <p>
        L’API è inclusa dal piano <strong>Starter</strong> (500 richieste al mese, 60 al minuto), <strong>Pro</strong>{' '}
        (3.000 al mese, 120 al minuto), <strong>Business</strong> ed <strong>Enterprise</strong> (senza tetto mensile). Il
        contatore si azzera il primo del mese; lo vedi in Dashboard → API &amp; Webhook.
      </p>

      <h2>1. Autenticazione</h2>
      <h3>Chiave API</h3>
      <p>
        Crea una chiave da Dashboard → API &amp; Webhook → Chiavi API. Ha il formato <code>dq_…</code>, si mostra una
        sola volta e può essere di sola lettura o di lettura e scrittura. Passala nell’header{' '}
        <code>Authorization</code>:
      </p>
      <Code>{`curl ${API}/api/v1/qr \\
  -H "Authorization: Bearer dq_xxxxxxxxxxxx_yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy"`}</Code>
      <p>
        Una chiave lavora sull’organizzazione che l’ha creata. Le rotte di fatturazione, account e pannello staff non
        sono raggiungibili con una chiave.
      </p>

      <h3>OAuth 2.0 (app di terzi)</h3>
      <p>
        Se il tuo software deve agire per conto di <em>altri</em> utenti DenQr, registra un’app da Dashboard → API
        &amp; Webhook → App OAuth e usa il flusso <strong>Authorization Code con PKCE</strong>. Scope disponibili:{' '}
        <code>read</code> e <code>write</code>.
      </p>
      <Code>{`1. Manda l'utente a
   https://denqr.com/oauth/authorize?response_type=code
     &client_id=CLIENT_ID&redirect_uri=https://tuaapp.it/callback
     &scope=read%20write&state=STATO
     &code_challenge=BASE64URL(SHA256(verifier))&code_challenge_method=S256

2. L'utente autorizza e torna su redirect_uri?code=…&state=…

3. Scambia il codice con i token (form-urlencoded o JSON):
   POST ${API}/api/v1/oauth/token
   grant_type=authorization_code&code=…&redirect_uri=…
   &client_id=…&code_verifier=…        # app pubbliche (PKCE)
   &client_secret=…                     # in alternativa, app server

   → { "access_token": "dqo_…", "token_type": "Bearer", "expires_in": 3600,
       "refresh_token": "dqr_…", "scope": "read write" }

4. Rinnova con grant_type=refresh_token&refresh_token=dqr_…&client_id=…
   (il refresh token vecchio viene invalidato: usa sempre l'ultimo ricevuto)

5. Revoca: POST ${API}/api/v1/oauth/revoke  token=…&client_id=…`}</Code>
      <p>
        I token <code>dqo_…</code> si usano come una chiave API. Le richieste contano nella quota
        dell’organizzazione che ha autorizzato l’app.
      </p>

      <h2>2. QR Code</h2>
      <ul>
        <Endpoint metodo="GET" path="/qr" testo="elenco, con search, status, type, mode, folderId, sort, page, perPage" />
        <Endpoint metodo="POST" path="/qr" testo="crea un QR Code" />
        <Endpoint metodo="GET" path="/qr/:id" testo="dettaglio" />
        <Endpoint metodo="PATCH" path="/qr/:id" testo="modifica nome, cartella, scadenza, password, UTM…" />
        <Endpoint metodo="POST" path="/qr/:id/destination" testo="cambia la destinazione di un dinamico (body: { payload, rules? })" />
        <Endpoint metodo="PATCH" path="/qr/:id/design" testo="cambia colori, forma, logo, cornice" />
        <Endpoint metodo="POST" path="/qr/:id/duplicate" testo="duplica" />
        <Endpoint metodo="POST" path="/qr/:id/archive" testo="sposta nel cestino (i dinamici smettono di rispondere)" />
        <Endpoint metodo="POST" path="/qr/:id/restore" testo="ripristina dal cestino" />
        <Endpoint metodo="DELETE" path="/qr/:id" testo="elimina definitivamente" />
        <Endpoint metodo="GET" path="/qr/:id/export?format=png|svg|pdf&size=1024" testo="scarica il file" />
        <Endpoint metodo="GET" path="/qr/types" testo="tipi disponibili con i campi del payload (pubblica)" />
      </ul>
      <h3>Creare un QR</h3>
      <Code>{`POST ${API}/api/v1/qr
Content-Type: application/json

{
  "name": "Menu tavolo 4",
  "type": "url",              // vedi GET /qr/types: url, text, email, wifi, vcard, menu, …
  "mode": "dynamic",          // "static" = contenuto dentro al codice, non modificabile
  "payload": { "url": "https://esempio.it/menu" },
  "folderId": null,           // opzionale
  "expiresAt": null,          // opzionale, ISO 8601
  "maxScans": null,           // opzionale
  "utm": { "utm_source": "tavolo" },   // opzionale
  "design": { "foreground": "#0C1B29", "pattern": "rounded" }   // opzionale
}

→ 200 { "qr": { "id": "…", "shortCode": "waiTH7J", "shortUrl": "https://qr.denqr.com/waiTH7J", … } }`}</Code>
      <p>
        Un QR <strong>dinamico</strong> passa da <code>qr.denqr.com</code>: puoi cambiarne la destinazione dopo la stampa e
        ricevi le statistiche. Conta nella quota di QR dinamici del piano.
      </p>

      <h2>3. Cartelle e statistiche</h2>
      <ul>
        <Endpoint metodo="GET" path="/folders" testo="elenco cartelle" />
        <Endpoint metodo="POST" path="/folders" testo="crea (body: { name })" />
        <Endpoint metodo="PATCH" path="/folders/:id" testo="rinomina" />
        <Endpoint metodo="DELETE" path="/folders/:id" testo="elimina (i QR restano, senza cartella)" />
        <Endpoint metodo="GET" path="/analytics/overview?from&to&qrId&country&device" testo="scansioni totali, uniche, serie giornaliera, paesi, dispositivi" />
        <Endpoint metodo="GET" path="/analytics/qr/:id?from&to" testo="statistiche di un singolo QR" />
        <Endpoint metodo="GET" path="/analytics/export?from&to" testo="CSV delle scansioni" />
      </ul>

      <h2>4. Webhook</h2>
      <p>
        Da Dashboard → API &amp; Webhook → Webhook (o via API su <code>{'/'}developer/hooks</code>) registri un URL{' '}
        <strong>https pubblico</strong> e scegli gli eventi. Per ognuno ricevi un POST JSON:
      </p>
      <Code>{`POST https://tuoserver.it/denqr
Content-Type: application/json
X-DenQr-Event: qr.scanned
X-DenQr-Delivery: cmu5rgifh000qlt11shx4obxl
X-DenQr-Signature: t=1789660419,v1=5f1a…

{
  "id": "cmu5rgifh000plt11ofyznmy4",
  "type": "qr.scanned",
  "created_at": "2026-09-17T16:45:31.086Z",
  "data": {
    "qr_id": "…", "short_code": "waiTH7J", "scanned_at": "…", "unique": true,
    "country": "IT", "city": "Milano", "device": "mobile", "os": "iOS", "browser": "Safari",
    "referrer": null, "utm": null
  }
}`}</Code>
      <h3>Eventi</h3>
      <ul>
        <li><code>qr.created</code>, <code>qr.updated</code>, <code>qr.destination_changed</code>, <code>qr.archived</code>, <code>qr.deleted</code></li>
        <li><code>qr.scanned</code> — ogni scansione di un QR dinamico, senza dati personali (niente IP)</li>
      </ul>
      <h3>Verificare la firma</h3>
      <p>
        Calcola <code>HMAC-SHA256(segreto, t + "." + corpo_grezzo)</code> e confrontalo con <code>v1</code> in modo a tempo
        costante; rifiuta se <code>t</code> è più vecchio di 5 minuti. Il segreto (<code>whsec_…</code>) lo vedi una sola
        volta alla creazione del webhook.
      </p>
      <Code>{`// Node.js
import { createHmac, timingSafeEqual } from 'node:crypto';

function verifica(segreto, header, corpo) {
  const { t, v1 } = Object.fromEntries(header.split(',').map((p) => p.split('=')));
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const atteso = createHmac('sha256', segreto).update(\`\${t}.\${corpo}\`).digest('hex');
  return timingSafeEqual(Buffer.from(atteso), Buffer.from(v1));
}`}</Code>
      <h3>Consegna e retry</h3>
      <p>
        Rispondi <strong>2xx entro 10 secondi</strong>. Altrimenti riproviamo 5 volte con attese crescenti (1 min, 5 min,
        30 min, 2 h, 12 h). Dopo 20 consegne fallite di fila il webhook si spegne da solo: lo riattivi dalla dashboard.
        Ogni evento e ogni tentativo restano visibili 30 giorni nel tab Eventi.
      </p>

      <h2>5. Errori e limiti</h2>
      <p>Gli errori hanno sempre la forma <code>{'{ "error": { "code": "…", "message": "…", "details": {} } }'}</code>.</p>
      <ul>
        <li><code>401 UNAUTHENTICATED</code> — chiave o token mancanti, non validi, revocati o scaduti</li>
        <li><code>403 FORBIDDEN</code> — scope insufficiente (serve <code>write</code>) o rotta non disponibile via API</li>
        <li><code>403 FEATURE_NOT_AVAILABLE</code> — funzione non inclusa nel piano</li>
        <li><code>422 VALIDATION_FAILED</code> — campi mancanti o non validi (<code>details</code> spiega quali)</li>
        <li><code>404 QR_NOT_FOUND</code> / <code>NOT_FOUND</code></li>
        <li><code>429 RATE_LIMITED</code> — troppe richieste al minuto</li>
        <li><code>403 QUOTA_EXCEEDED</code> — quota mensile o limite del piano raggiunto</li>
      </ul>
      <p>
        Domande o bisogno di più richieste? Scrivi a{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>.
      </p>
    </LegalPage>
  );
}

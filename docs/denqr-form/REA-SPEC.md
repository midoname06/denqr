# DenQr Form — specifica (indagine REA + Playwright, 16 ott 2026)

Riferimento studiato: **TIGER FORM** di QR TIGER (`form-qr-code-generator.com`) e il
video "How to Create and Share Forms Easily with TIGER FORM" (YouTube `H8fJhpAnwv4`,
6:21). Ricostruzione *clean-room*: da qui si costruisce con codice, testi, icone e
marchio DenQr. Nessun codice, asset o testo loro va nel prodotto.

Legenda: **[O]** osservato · **[D]** dedotto · **[S]** scelta nostra.
Evidenze: REA `ev_36422bed…` (elenco pagine CDP), `ev_40c9ba05…` (ispezione della
home: app Nuxt/Vue, 48 risorse tutte sul loro dominio, testi via accessibilità);
Playwright: home, `/pricing`, `/templates`, `/form` (editor aperto senza account,
campi aggiunti, schede Customization e AI); trascrizione inglese del video.

## 1. Cos'è

- [O] Un costruttore di moduli online: chi lo crea ottiene un **link e un QR
  dinamico**; chi inquadra compila il modulo dal telefono; le risposte arrivano
  in una dashboard.
- [O] Usi dichiarati: iscrizioni a eventi, candidature, valutazioni, sondaggi,
  feedback, prenotazioni, consensi, ordini al ristorante, quiz ed esami.
- [O] Il QR resta lo stesso dopo la pubblicazione: le modifiche al modulo si
  vedono subito (video 5:10).

## 2. Editor (`/form`, si apre senza account)

- [O] Colonna sinistra a tre schede: **Campi** · **Personalizzazione** · **AI**.
  A destra l'anteprima del modulo, con interruttore computer/telefono.
- [O] Intestazione: titolo e descrizione; lingua del modulo (≈30 lingue).
- [O] Ogni clic su un campo lo aggiunge in fondo all'anteprima, con avviso
  "Field added to the form".
- [O] **Campi base**: Nome (nome + cognome), Indirizzo, Telefono, Genere, Email,
  Titolo (testo di sezione), Descrizione, Data, Ora, Testo breve, Testo lungo.
- [O] **Campi generali**: Scelta singola, Scelta multipla, Selezione a più livelli
  (menu a cascata), Lista di controllo, Posizione, Firma, Numero, Tabella ("Sheet").
- [O] **Campi multimediali**: Audio, Documento, Foto, Video (caricati da chi
  risponde, dedotto dalla voce "Space Available" nei piani).
- [O] **Personalizzazione**: logo (PNG/JPG/SVG); sfondo intestazione pieno,
  sfumato o immagine; colore del testo; colore intestazione e pulsante;
  sfondo esterno per tablet/computer; temi pronti ("Presets").
- [O] **AI**: una casella "Descrivi il tuo modulo" → "Genera modulo".
- [O] **Modalità quiz** (interruttore in alto): punti per domanda, risposte
  giuste, punteggio minimo, tempo limite, una domanda per volta, domande
  mescolate, risposte giuste e punteggio alla fine, messaggi di superato,
  non superato e tempo scaduto.
- [O] Pulsanti finali: **Genera QR Code** e **Crea modulo**. Il salvataggio
  richiede l'account (dedotto: senza account "Genera QR Code" porta all'AI).
- [ ] Non osservato: il tratto 2:45–4:00 del video, solo immagini senza voce;
  YouTube ha rifiutato il download (HTTP 403). Probabilmente contiene la
  pubblicazione e le impostazioni del modulo.

## 3. Dopo la creazione

- [O] Personalizzazione del QR (motivo, occhi, logo, colori, cornice con
  invito) o un modello; esportazione singola o più QR per pagina, con
  formato carta.
- [O] Dashboard "Gestisci moduli": modifica, **risposte**, statistiche.
- [O] **Esporta le risposte** per analizzarle (formato non visto; CSV o Excel
  probabili [D]).
- [O] Condivisione via email o copia del link.
- [O] Modelli pronti per categoria: candidature, iscrizioni, eventi, sondaggi,
  sondaggi rapidi, segnalazioni, richieste, prenotazioni, consensi, checklist,
  lavoro, informazioni, valutazioni, feedback.
- [O] Funzioni del QR nei piani: conteggio e luogo delle scansioni, pagina di
  ringraziamento personalizzata, password, notifica alle scansioni, scadenza,
  Google Analytics, dominio proprio.
- [O] Integrazioni dichiarate: HubSpot, Zapier, Canva; API.

## 4. Piani (loro, per orientamento)

- [O] Free: 5 moduli, 100 risposte/mese, 100 MB, 100 campi per modulo, il loro
  logo sul modulo. Starter $14: 25 moduli, 1.000 risposte, 1 GB. Business $32:
  50 moduli, 2.000 risposte, 10 GB. Professional $113: 130 moduli, 6.000 risposte.

## 5. Come lo costruiamo in DenQr

- [S] Nuovo tipo di QR ospitato **`denqrform`**, come DenQr Page: plugin in
  `packages/core/src/registry/plugins-hosted.ts`, dati del modulo nel JSON del
  QR, pagina servita dal redirect (`qr.denqr.com/<codice>`) e da un indirizzo
  breve `denqr.com/f/<nome>`.
- [S] Un **unico renderer** del modulo in `@qrv/core` (come `renderDenqrPage`),
  usato sia dalla pagina pubblica sia dall'anteprima dell'editor: quello che
  vedi è quello che compila il cliente.
- [S] **Risposte** in una tabella nuova `form_submissions` (qrId, orgId, data,
  risposte JSON, file collegati, paese e dispositivo come le statistiche di
  DenQr Page). Invio dalla pagina pubblica al redirect, con protezione dai bot
  (campo trappola, limite di invii per IP) e validazione dei campi
  obbligatori lato server.
- [S] Dashboard: elenco moduli, risposte in tabella e scheda singola,
  **esportazione CSV**, email al proprietario a ogni risposta (opzionale).
- [S] Limiti per piano con le funzioni di piano esistenti (`plans.ts` +
  migrazione), come per DenQr Page e i file.
- [S] Stile DenQr (lime, sabbia, verde scuro, Archivo/Inter), testi italiani,
  nessuna immagine con testo.

## 6. Non faremo (per ora)

- [S] Copiare marchio, testi, icone o modelli di TIGER FORM.
- [S] Integrazioni HubSpot/Zapier e dominio proprio: dopo, se servono.

## 7. Decisioni dell'utente e fasi (16 ott 2026)

- Campi della prima versione: contatto (nome, email, telefono, indirizzo),
  risposte (testo breve e lungo, numero, data, ora), scelte (singola,
  multipla, tendina, stelle), titolo di sezione. Niente file da chi risponde.
- Piani: **solo Starter e Pro** pubblicano (funzione `denqr_form`); sul Free
  si prepara e si prova nell'anteprima, come DenQr Page.
- **Fase 1 (fatta)**: tipo `denqrform`, renderer e validazione in `@qrv/core`,
  pagina pubblica e invio (`qr.denqr.com/<codice>/risposta`, trappola per i
  bot, 10 invii ogni 10 minuti per indirizzo), tabella `form_submissions`,
  editor e risposte in `/dashboard/moduli`, CSV, pagina `/denqr-form`.
- Fase 2: email al proprietario a ogni risposta; modelli pronti.
- Fase 3: quiz con punteggio (risposte giuste, punti, soglia, tempo).
- Fase 4: modulo creato con l'AI da una descrizione.
- Da valutare: link breve `denqr.com/f/<nome>` (riusando `pageSlug`).

## 8. Editor rifatto sul video (16 ott 2026)

Dal video scaricato dall'utente (fotogrammi ogni 4 s, 0:55–5:35) [O]:
- tre colonne: componenti a sinistra (sezioni Common/Basic/Multimedia/Special/Appearance),
  il modulo al centro modificabile (titolo e descrizione nella testa, campi con maniglia
  per trascinare), a destra Generate QR Code / Save for later / Preview;
- clic su un campo → barra Clone/Edit/Delete e pannello con etichetta, opzioni
  (aggiungi, riordina, elimina) e "Required";
- anteprima a tutto schermo con Mobile/Desktop, sfondo ("backdrop") su desktop;
- testa del modulo colorata (pieno, sfumato, immagine) con logo;
- "Generate QR Code" → finestra di personalizzazione del QR ed esportazione
  (anche più QR per foglio: [S] non fatto ora);
- "Manage Forms": totali risposte e scansioni, tabella con Edit Form / Submissions,
  data, risposte, QR, scansioni; risposte in tabella con dettaglio laterale.
Ricostruito in DenQr con stile e testi propri [S].

## 9. Editor a due colonne, archivio, cartelle, modelli (16 ott 2026)

Osservato dal vivo nell'account TIGER FORM (editor di oggi, diverso dal video) [O]:
due colonne (pannello a schede Common Fields / Customization / AI + anteprima
con selettore computer/telefono; Generate QR Code e Create Form in fondo al
pannello); Manage Forms con filtro cartelle, schede Current/Archived, ricerca,
colonne ordinabili, casella di selezione per riga.
Fatto in DenQr [S]: editor a due colonne (le impostazioni del campo selezionato
si aprono nel pannello a sinistra), Correnti/Archiviati (archiviare = stato
`archived`, come il cestino: niente risposte, nulla cancellato, ripristinabile),
cartelle (filtro, creazione, "sposta in cartella"), selezione multipla con
azioni in blocco, 6 modelli pronti in `apps/web/src/lib/modelliModulo.ts`
(galleria `/dashboard/moduli/modelli`, `?modello=<id>` apre l'editor già compilato).

## 10. Limiti per piano (16 ott 2026, richiesta dell'utente)

Il QR del modulo si ottiene solo con un piano a pagamento, con un tetto ai moduli
pubblicati: **Starter 1, Pro 5**, Free 0 (si prepara e si prova, non si pubblica),
piani non in vendita illimitati. Funzione di piano `denqr_form_limit`; contano i moduli
non archiviati (archiviare libera un posto). Il controllo è sul server alla creazione,
al ripristino da archivio e alla duplicazione (`qrService.ts`); l'editor avvisa prima di
provarci e l'elenco mostra "Moduli pubblicati: N di M". Si cambia dal pannello staff.

## 11. Fasi 2-4: email, quiz, AI (17 ott 2026)

- **Email a ogni risposta** [S]: interruttore nella scheda "Dopo l'invio" (`notify`, `notifyTo`;
  vuoto = email dell'account). Il redirect salva la risposta con `notifiedAt = null` solo se
  l'avviso è attivo; l'API (`notificaModuliService`, ogni minuto) prenota le righe, manda
  una email per modulo (più risposte insieme = un solo messaggio, fino a 5 per esteso) e
  rimette a null se l'invio fallisce (entro 24 ore). Nessuna variabile nuova su Railway.
- **Quiz** [O: TIGER FORM ha punti, soglia, messaggi] [S]: campi scelta/multipla/tendina con
  `correct` e `points`; `quiz`, `quizPass` (%), `quizShowResult`, `quizShowCorrect`, testi
  superato/non superato. `valutaQuiz` gira SOLO sul server (redirect): le risposte giuste non
  stanno mai nell'HTML pubblico (c'è un test). Multipla = tutte e sole. Punteggio salvato
  in `score`/`scoreMax`, colonna nella tabella, nel dettaglio e nel CSV. Non fatti: tempo
  limite, una domanda per volta, domande mescolate.
- **Crea con l'AI** [S]: `POST /qr/forms/ai` (Claude, stessa chiave dei menu, 10 richieste
  l'ora per organizzazione); il risultato è ripulito (tipi ammessi, opzioni ≥ 2, risposte giuste
  tra le opzioni, max 25 campi) e sostituisce i campi nell'editor; l'aspetto resta.

## 12. Link breve denqr.com/f/<nome> (17 ott 2026)

Come `/p/<nome>` delle DenQr Page: stessa colonna `pageSlug` (unica, quindi un nome vale per
una sola pagina o modulo), campo "Link breve del modulo" nella scheda "Dopo l'invio" (segue il
titolo finché non lo si tocca), salvato dopo il modulo via `PUT /qr/:id/page-slug`. Il sito
(`app/f/[slug]/route.ts`) inoltra al redirect `GET /f/:slug`, che mostra lo stesso modulo del QR
senza contare una scansione. L'invio parte dal browser verso `qr.denqr.com/<codice>/risposta`:
il redirect ha già CORS aperto (`@fastify/cors`, `origin: true`), quindi non serve altro.

## 13. Modelli con foto (17 ott 2026)

21 modelli in `apps/web/src/lib/modelliModulo.ts` (Lavoro, Eventi, Sondaggi, Prenotazioni, Feedback), ognuno con
fascia fotografica, colore del pulsante e sfondo propri (`look(id, accento, sfondo)`). Le foto sono
generate con l'API Higgsfield (nessun testo), in `apps/web/public/denqr-form/modelli/<id>.webp`,
~1600 px di larghezza, ritagliate a banner. Il modello salva l'URL assoluto `https://denqr.com/...`
(la pagina pubblica vive su un altro dominio). Per cambiare una foto: stesso nome file.

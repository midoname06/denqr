# Google Ads per DenQr

Piano del 20 ottobre 2026. La misurazione delle conversioni è già nel sito (commit `adfa4fa`) e resta spenta finché non si completano i passi 1–3.

## 1. Creare l'account (lo fai tu)

1. Vai su [ads.google.com](https://ads.google.com) con l'account Google dell'azienda.
2. Scegli **"Passa alla modalità Expert"** in basso nella prima schermata. Così salti la "campagna intelligente" guidata, che spende male e non permette di scegliere le parole chiave.
3. Crea l'account **senza campagna** ("Crea un account senza una campagna"), con paese Italia, fuso orario Roma e valuta EUR. La valuta non si può più cambiare.
4. Inserisci i dati di fatturazione e il metodo di pagamento.

## 2. Creare le due conversioni

In Google Ads apri **Obiettivi → Conversioni → Riepilogo → Nuova azione di conversione → Sito web**, poi scegli **"Configura manualmente con il codice"**.

| Nome | Categoria | Valore | Conteggio | Finestra |
|---|---|---|---|---|
| Registrazione DenQr | Registrazione | Non utilizzare un valore | Una | 30 giorni |
| Acquisto piano DenQr | Acquisto | Usa valori diversi (default 5,99 €) | Ogni | 30 giorni |

Per ognuna, nella scheda **"Utilizza Google Tag"**, Google mostra un codice con `send_to: 'AW-XXXXXXXXX/YYYYYYY'`:
- `AW-XXXXXXXXX` è l'**ID** (uguale per le due conversioni);
- la parte dopo `/` è l'**etichetta** (diversa per ognuna).

Imposta **"Acquisto piano"** come conversione **principale** e **"Registrazione"** come **secondaria**: all'inizio la registrazione serve a vedere cosa funziona, ma il budget deve andare verso chi paga. Quando gli acquisti superano i 30 al mese, si può far ottimizzare le offerte direttamente su quelli.

## 3. Mettere l'ID nel sito

Su Railway, servizio **web**, aggiungi tre variabili, poi fai un nuovo deploy (entrano nel build):

```
NEXT_PUBLIC_GOOGLE_ADS_ID=AW-XXXXXXXXX
NEXT_PUBLIC_GOOGLE_ADS_LABEL_REGISTRAZIONE=etichetta-registrazione
NEXT_PUBLIC_GOOGLE_ADS_LABEL_ACQUISTO=etichetta-acquisto
```

Dopo aver salvato, controlla nel Raw Editor che i nomi delle variabili non siano stati troncati: è già successo modificando delle variabili su Railway.

Il tag si carica solo per chi accetta **"Marketing"** nel banner dei cookie (Consent Mode v2). Le conversioni avvenute prima della scelta partono solo se poi la persona accetta. Per controllare che arrivino, in Google Ads guarda la colonna **Stato** delle conversioni: dopo la prima registrazione di prova passa a "Attiva" (può volerci qualche ora).

## 4. Struttura delle campagne

Il sito è in 5 lingue, ma conviene partire in piccolo e allargare solo dove i numeri tornano.

| Fase | Campagna | Paesi | Lingua dell'annuncio | Pagina di arrivo | Budget al giorno |
|---|---|---|---|---|---|
| 1 | Search IT | Italia, Svizzera (Ticino), San Marino | Italiano | `denqr.com/…` | 10 € |
| 1 | Search ES | Spagna | Spagnolo | `denqr.com/es/…` | 5 € |
| 2 | Search FR | Francia, Belgio, Svizzera | Francese | `denqr.com/fr/…` | 5 € |
| 2 | Search DE | Germania, Austria, Svizzera | Tedesco | `denqr.com/de/…` | 5 € |
| 3 | Search EN | Irlanda, Paesi Bassi, paesi nordici, Malta | Inglese | `denqr.com/en/…` | 5 € |

- **Una campagna per lingua**, non per paese: gli annunci e le pagine di arrivo sono gli stessi. I paesi si separano dopo, se uno costa molto più degli altri.
- **Fase 2 e 3** solo quando la fase 1 ha almeno 2–3 settimane di dati e un costo per registrazione accettabile.
- **Inglese** non su USA e Regno Unito all'inizio: i clic costano molto di più e la concorrenza (QR Tiger, QR Code Generator) è più forte.
- Impostazioni di ogni campagna:
  - **Rete di ricerca**: sì. **Rete Display**: no (spreca budget all'inizio). **Partner di ricerca**: no.
  - **Località**: "Presenza: persone che si trovano nelle località target" (non "che hanno mostrato interesse").
  - **Offerte**: per le prime 2 settimane "Massimizza i clic" con CPC massimo 0,80 € (IT/ES) e 1,20 € (FR/DE/EN). Poi "Massimizza le conversioni".
  - Programmazione: sempre attiva. **Rotazione annunci**: ottimizza.

## 5. Gruppi di annunci e parole chiave (Italia)

Ogni gruppo porta alla pagina più vicina a quello che la persona cerca. Usa la **corrispondenza a frase** (tra virgolette) e la **corrispondenza esatta** [tra quadre], non la generica.

| Gruppo | Parole chiave | Pagina di arrivo |
|---|---|---|
| Generatore | "generatore qr code", "crea qr code", "creare qr code gratis", [qr code generator] | `/genera` |
| QR dinamico | "qr code dinamico", "qr code modificabile", "cambiare link qr code" | `/genera/sito-web` |
| Menu ristorante | "menu qr code", "menu digitale ristorante", "qr code menu ristorante" | `/genera/menu` |
| vCard | "qr code biglietto da visita", "qr code vcard" | `/genera/vcard` |
| Wi-Fi | "qr code wifi", "qr code password wifi" | `/genera/wifi` |
| Con logo | "qr code con logo", "qr code personalizzato" | `/genera` |

Per le altre lingue usa gli stessi gruppi con le parole chiave tradotte. Ad esempio, in spagnolo: "generador de códigos qr", "código qr dinámico", "menú qr restaurante", "qr wifi", "qr con logo". La pagina di arrivo è la stessa con il prefisso della lingua (`/es/genera/menu`).

Prima di partire controlla i volumi nello **Strumento di pianificazione delle parole chiave** (Strumenti → Pianificazione): togli le parole sotto le 50 ricerche al mese.

### Parole chiave negative (per tutte le campagne)

```
lettore, leggere, scanner, scansionare, scansiona, app, apk, download app, green pass,
covid, inps, pagopa, spid, cie, whatsapp web, decodificare, codice a barre, ean,
lavoro, corso, tesi, cos'è, significato, storia, wikipedia, stampante
```

Chi cerca come **leggere** un QR non cerca un generatore: senza queste negative è il primo spreco di budget. Aggiungi poi ogni settimana i termini inutili che trovi in **Parole chiave → Termini di ricerca**.

## 6. Annunci (adattabili della rete di ricerca)

Un annuncio per gruppo. Fissa in posizione 1 il titolo che contiene la parola chiave del gruppo (es. "Menu Digitale con QR Code" nel gruppo Menu).

### Italiano

**Titoli** (max 30 caratteri, già controllati):

- Generatore QR Code Gratis
- Crea il tuo QR Code
- QR Code con Logo e Colori
- QR Dinamici Modificabili
- Menu Digitale con QR Code
- QR Code per vCard e Wi-Fi
- Statistiche di Scansione
- Pronto in 30 Secondi
- Senza Carta di Credito
- Piani da 5,99 € al Mese
- Il Generatore Italiano
- Cambia Link Dopo la Stampa
- Download PNG e SVG
- Assistenza in Italiano
- Prova DenQr Gratis

**Descrizioni** (max 90 caratteri):

- Crea QR Code gratis con logo, colori e cornici. Scarica in PNG e SVG in pochi secondi.
- QR dinamici: cambi la destinazione anche dopo la stampa e vedi chi scansiona e dove.
- Menu digitali, vCard, Wi-Fi, PDF e link. Parti gratis, passa a Starter quando ti serve.
- Il generatore di QR Code italiano, semplice e con assistenza in italiano. Parti gratis.

### Inglese

**Titoli** (max 30 caratteri, già controllati):

- Free QR Code Generator
- Create Your QR Code
- QR Codes with Logo & Colours
- Editable Dynamic QR Codes
- Digital Menu QR Code
- QR Codes for vCard & Wi-Fi
- Scan Analytics Included
- Ready in 30 Seconds
- No Credit Card Needed
- Plans from €5.99 a Month
- Change Links After Printing
- Download PNG and SVG
- Try DenQr for Free

**Descrizioni** (max 90 caratteri):

- Create free QR codes with your logo, colours and frames. Download PNG and SVG in seconds.
- Dynamic QR codes: change the destination after printing and see who scans and where.
- Digital menus, vCards, Wi-Fi, PDFs and links. Start free, upgrade when you need more.
- Made in Italy, simple to use, with real human support. Start free, no credit card.

### Spagnolo

**Titoli** (max 30 caratteri, già controllati):

- Generador de Códigos QR
- Crea tu Código QR Gratis
- QR con Logo y Colores
- Códigos QR Dinámicos
- Menú Digital con QR
- QR para vCard y Wi-Fi
- Estadísticas de Escaneo
- Listo en 30 Segundos
- Sin Tarjeta de Crédito
- Planes desde 5,99 € al Mes
- Prueba DenQr Gratis

**Descrizioni** (max 90 caratteri):

- Crea códigos QR gratis con tu logo, colores y marcos. Descarga en PNG y SVG al momento.
- QR dinámicos: cambia el destino después de imprimir y mira quién escanea y dónde.
- Menús digitales, vCard, Wi-Fi, PDF y enlaces. Empieza gratis y mejora cuando quieras.
- Hecho en Italia, fácil de usar y con soporte cercano. Empieza gratis, sin tarjeta.

### Francese

**Titoli** (max 30 caratteri, già controllati):

- Générateur de QR Code
- Créez votre QR Code Gratuit
- QR Code avec Logo
- QR Codes Dynamiques
- Menu Digital avec QR Code
- QR Code vCard et Wi-Fi
- Statistiques de Scans
- Prêt en 30 Secondes
- Sans Carte Bancaire
- Dès 5,99 € par Mois
- Essayez DenQr Gratuitement

**Descrizioni** (max 90 caratteri):

- Créez des QR codes gratuits avec logo, couleurs et cadres. Téléchargez en PNG et SVG.
- QR dynamiques : changez la destination après l’impression et suivez les scans.
- Menus digitaux, vCard, Wi-Fi, PDF et liens. Commencez gratuitement, évoluez ensuite.
- Conçu en Italie, simple à utiliser, avec un vrai support. Gratuit, sans carte bancaire.

### Tedesco

**Titoli** (max 30 caratteri, già controllati):

- QR-Code Generator
- QR-Code Kostenlos Erstellen
- QR-Code mit Logo
- Dynamische QR-Codes
- Digitale Speisekarte per QR
- QR-Code für vCard und WLAN
- Scan-Statistiken
- In 30 Sekunden Fertig
- Ohne Kreditkarte
- Ab 5,99 € pro Monat
- DenQr Kostenlos Testen

**Descrizioni** (max 90 caratteri):

- Erstelle kostenlose QR-Codes mit Logo, Farben und Rahmen. Download als PNG und SVG.
- Dynamische QR-Codes: Ziel nach dem Druck ändern und sehen, wer wo scannt.
- Speisekarten, vCards, WLAN, PDFs und Links. Kostenlos starten, später upgraden.
- Aus Italien, einfach zu bedienen, mit echtem Support. Kostenlos starten, ohne Karte.

**Estensioni (asset) da aggiungere a livello di account**:
- **Sitelink**: Prezzi (`/prezzi`), Menu digitale (`/genera/menu`), QR dinamico (`/genera/sito-web`), Registrati (`/registrati`).
- **Callout**: "Gratis per sempre", "Senza carta di credito", "PNG e SVG", "Assistenza in italiano".
- **Snippet strutturati**, intestazione "Tipi": Link, Menu, vCard, Wi-Fi, PDF, Social.
- **Logo** e nome dell'attività "DenQr".

## 7. Le prime 4 settimane

- **Ogni 2–3 giorni**: controlla i termini di ricerca e aggiungi le negative.
- **Dopo 2 settimane**: metti in pausa le parole chiave con più di 30 clic e zero registrazioni.
- **Quando un gruppo ha almeno 15 registrazioni**: passa la campagna a "Massimizza le conversioni".
- **Obiettivo indicativo** in Italia: costo per registrazione sotto i 3 € e costo per acquisto sotto i 40 €. Starter vale 5,99 € al mese, quindi un cliente che resta 7 mesi ripaga questa cifra.

## 8. Essere visibili in tutti i paesi senza pagare (SEO)

Gli annunci portano traffico finché li paghi; per essere trovato in ogni paese senza pagare serve la ricerca organica:

1. **Search Console** (già attiva): controlla ogni settimana **Indicizzazione → Pagine** per le versioni `/en`, `/es`, `/fr`, `/de` (la sitemap ne elenca 183). Se qualcuna resta "Rilevata, attualmente non indicizzata", richiedi l'indicizzazione dallo strumento Controllo URL.
2. **Bing Webmaster Tools**: importa la proprietà da Search Console in un clic. Vale anche per DuckDuckGo ed Ecosia.
3. **Profilo dell'attività su Google** (Google Business Profile), se c'è una sede: aiuta per le ricerche con il nome "DenQr".
4. **Link da altri siti**: elenchi di strumenti (Product Hunt, AlternativeTo, Capterra, G2) e directory italiane di software. Ognuno aiuta il sito in tutte le lingue.

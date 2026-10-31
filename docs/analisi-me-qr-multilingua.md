# Come funziona il multilingua di me-qr.com (e cosa applicare a DenQr)

Analisi del 31 ottobre 2026, fatta dall'esterno: richieste HTTP con lingue del browser diverse, HTML delle pagine, sitemap, script del sito e risultati di Google in 6 paesi (Italia, Spagna, Francia, Germania, Brasile, Stati Uniti). Solo informazioni pubbliche; nessun testo o grafica da copiare.

## Cosa fa me-qr

| Punto | me-qr.com | DenQr oggi |
|---|---|---|
| Lingue | 33 (+ dominio separato me-qr.de per la Germania) | 5 (it, en, es, fr, de) |
| Lingua principale | Inglese sulla radice (`/`), le altre con prefisso (`/it`, `/es`…) | Italiano sulla radice, le altre con prefisso |
| Indirizzi delle pagine | Uguali in tutte le lingue, in inglese (`/it/qr-code-generator/google-review`). Solo qualche articolo del blog tedesco ha l'indirizzo tradotto | Uguali in tutte le lingue, in italiano (`/en/genera/wifi`) |
| Redirect in base alla lingua del browser | **Nessuno**: né dal server né dal JavaScript. Chi apre `me-qr.com` dall'Italia vede l'inglese | Nessun redirect; un avviso propone la lingua del browser |
| Come arriva il visitatore nella sua lingua | Da Google, grazie agli hreflang: in ogni paese Google mostra già la versione giusta (verificato in 6 paesi) | Stesso meccanismo |
| `<html lang>` e `og:locale` | Corretti per lingua | Corretti per lingua |
| hreflang | Su ogni pagina, tutte le 33 lingue, **senza x-default**; ripetuti 3 volte per lingua (errore loro) | Su ogni pagina, 5 lingue + x-default verso l'inglese |
| Canonical | Ogni lingua punta a sé stessa (sulle pagine interne il tag ha un attributo rotto, errore loro) | Ogni lingua punta a sé stessa |
| Sitemap | Indice con 4 sitemap; ogni lingua è un indirizzo a sé, **senza** alternate nella sitemap | Una sitemap con gli alternate hreflang per ogni pagina |
| Selettore lingua | Sulle pagine interne porta alla stessa pagina nell'altra lingua; in home porta alla home | Porta alla stessa pagina se esiste in quella lingua |
| Titoli e descrizioni | Scritti per lingua sulle ricerche locali, non tradotti parola per parola (es. tedesco "Link in QR Code umwandeln", portoghese "…do Brasil") | Tradotti dall'italiano |
| Pagina 404 | Restituisce davvero 404 (es. `/it/qr-code-generator/wifi` non esiste) | 404 |
| Paese del visitatore | Lo leggono (`data-country="Italy"`), ma per altro (prezzi/conversioni), non per la lingua | — |

## Le stelle nei risultati di Google

Nei risultati compare "Rating 4,8 (9.824)". Viene da:
- un widget **"vota questo strumento"** su ogni pagina generatore: i visitatori danno da 1 a 5 stelle (un voto per browser, ricordato con un cookie);
- i voti sono **per tipo di generatore** e condivisi tra le lingue (stessi 9.824 voti in italiano, spagnolo e portoghese);
- il totale va nei dati strutturati `WebApplication` → `aggregateRating`, e Google lo mostra come stelline.

Per DenQr si può fare solo con **voti veri** dei visitatori (regola del progetto: niente valutazioni inventate). Google accetta le valutazioni per le applicazioni software se il voto è visibile sulla pagina e i voti sono reali.

## Cosa conviene applicare a DenQr

1. **Titoli e descrizioni scritti sulle ricerche di ogni paese** (il punto che pesa di più). Oggi traduciamo l'italiano; me-qr scrive per lingua le parole che la gente cerca. Serve una ricerca di parole chiave per en/es/fr/de (Semrush, database dei rispettivi paesi) e poi riscrivere `SEO_TIPI` e i titoli delle pagine principali per lingua.
2. **Widget "vota questo generatore"** con voti veri, salvati nel database, mostrati sulla pagina e messi in `aggregateRating`. Porta le stelle nei risultati e alza i clic. Le stelle compaiono solo quando i voti sono abbastanza.
3. **Una sesta lingua: il portoghese** (Brasile e Portogallo). me-qr ha in Brasile pagine molto curate ("o gerador mais fácil do Brasil"). Con la struttura attuale basta un dizionario `pt.json` e la voce in `LINGUE`.
4. **Pagine per settore** (ristoranti, negozi, sanità, immobiliare, eventi…), come le `/page/features/qr-codes-for-*` di me-qr, in tutte le lingue: intercettano ricerche come "qr code per ristoranti".
5. **Da non copiare**:
   - il redirect automatico (non lo fanno neanche loro, e Google lo sconsiglia);
   - il dominio separato per la Germania;
   - gli errori: hreflang ripetuti e x-default mancante.
6. **Da tenere com'è**:
   - indirizzi uguali in tutte le lingue (li ha anche me-qr; cambiarli ora farebbe perdere le pagine già indicizzate);
   - avviso della lingua del browser senza redirect;
   - sitemap con alternate;
   - x-default verso l'inglese.

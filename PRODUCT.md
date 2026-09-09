# Product

## Register

product

## Users

Piccole imprese, ristoratori, negozianti e freelance in Italia che devono generare, personalizzare e tracciare QR Code (sito, vCard, WiFi, social, menu, pagamenti…) per uso reale: stampa, vetrine, biglietti da visita, materiale marketing. Molti non hanno competenze di design: arrivano da un tipo di contenuto (es. "voglio un QR per il mio WiFi"), compilano un form, personalizzano l'aspetto e scaricano il file pronto per la stampa o lo condividono con un link tracciabile.

## Product Purpose

DenQr genera QR Code multi-formato (statici e dinamici tracciabili), li personalizza con la stessa fidelity del file scaricato (l'anteprima nel browser e il PNG/SVG/PDF finale usano lo stesso renderer) e ne misura le performance da una dashboard (scansioni, dispositivi, posizione). Successo = l'utente arriva dal tipo di contenuto al file scaricabile in pochi minuti, senza sorprese tra quello che vede e quello che scarica.

## Brand Personality

Precisa e affidabile. Uno strumento tecnico su cui contare per qualcosa che altre persone scansioneranno davvero — l'estetica comunica cura e controllo, non è mai decorativa fine a sé stessa. Diretta: poche parole, azioni chiare, gerarchia netta tra "questo è attivo" e "questo no".

## Anti-references

Non deve sembrare un tool SaaS assemblato con un builder generico: tab piatte senza gerarchia, icone bootstrap-like intercambiabili, badge e bordi ovunque senza motivo, colore usato come decorazione invece che come stato. Non deve nemmeno virare verso il giocattoloso (colori sparati, forme troppo arrotondate) — resta uno strumento tecnico, non un prodotto consumer ludico.

## Design Principles

- **L'anteprima è la verità**: qualunque scelta visiva nel builder deve riflettere esattamente il file che l'utente scarica — mai un'approssimazione "quasi uguale".
- **Un compito alla volta**: le impostazioni di design (forma, occhi, logo, colori, cornice) restano isolate in pannelli separati invece di un form lungo indifferenziato — meno carico cognitivo per chi non ha esperienza di design.
- **Il colore comunica stato, non brand**: negli editor l'accento (indigo) segnala "questo è selezionato/attivo"; i colori propri di ogni funzione (icone dei pannelli, brand dei loghi social) restano stabili e non competono con lo stato.
- **Gerarchia leggibile a colpo d'occhio**: attivo vs inattivo, disponibile vs disabilitato devono essere inequivocabili senza dover leggere il testo.
- **La leggibilità del QR non si sacrifica mai per l'estetica**: ogni personalizzazione (pattern, occhi, cornice, logo) resta subordinata al fatto che il codice si scansioni davvero.

## Accessibility & Inclusion

WCAG AA come base: contrasto testo ≥4.5:1 (già verificato e corretto sulle etichette delle cornici QR in base alla luminanza dello sfondo), tab navigabili da tastiera con stato attivo chiaro, `prefers-reduced-motion` rispettato su tutte le animazioni (già implementato in `src/styles/index.css`). Pubblico non tecnico: niente gergo, azioni sempre etichettate con verbo + oggetto.

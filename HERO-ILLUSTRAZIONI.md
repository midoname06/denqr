# Illustrazioni hero — piano di produzione

Piano pronto da eseguire per rifare le illustrazioni degli hero con Higgsfield
(modello **Recraft V4.1**). Serve solo che ci siano crediti sull'account.

## Perché rifarle

L'hero mostra l'illustrazione fino a **420px di altezza** (`HeroArt.tsx`,
`lg:h-[420px]`), quindi su schermo retina servono **840px reali**. Nessuna
delle 23 attuali ci arriva: vanno da 433px (`home`) a 732px (`contatti`).
È per questo che si vedono sgranate.

| | attuale | serve |
|---|---|---|
| altezza | 433–732 px | ≥ 840 px |
| formato | WebP RGBA | PNG RGBA → WebP |
| sfondo | trasparente | trasparente (obbligatorio) |

## Due regole che vincolano i prompt

**1. Niente testo dentro l'immagine.** Le attuali contengono testo italiano
(`whatsapp.webp` ha "Scansiona e chatta con noi!", `home.webp` un'intera UI
con etichette). Un modello generativo il testo lo storpia sempre, in
qualunque lingua. Quindi le nuove si chiedono **con lo schermo pulito**, e il
testo — dove serve — si compone dopo in SVG.

**2. Niente QR disegnati dall'AI.** Un QR generato è finto: non si scansiona.
E noi abbiamo già un renderer che ne produce di veri e pixel-perfect
(`packages/core/src/qr/render.ts`, lo stesso del prodotto). Quindi si chiede
al modello **un rettangolo bianco vuoto sullo schermo del dispositivo**, e ci
componiamo sopra un QR vero con `renderSvg`. Risultato: le illustrazioni del
sito contengono codici realmente scansionabili — coerente con il principio
"l'anteprima è la verità" di `PRODUCT.md`.

Stessa logica per i loghi dei social: **non chiederli al modello** (marchi
registrati, e verrebbero fuori imitazioni approssimative). Abbiamo già i loghi
ufficiali in `apps/web/src/mock/brandLogos.ts`, generati da Simple Icons: si
compongono sopra.

## Parametri di generazione

```
model:        recraft_v4_1
model_type:   standard
resolution:   1k          → 1024px sul lato lungo, sopra gli 840 che servono
aspect_ratio: 3:4         (verticali) · 4:3 (orizzontali: home, personalizza, contatti)
colors:       #0C1B29 #FDB312 #FD292C #3D5DF9 #F8B195
background_color: null    → sfondo trasparente
```

**Costo: 1,25 crediti per immagine.** 30 immagini = **~38 crediti**; con due
varianti a immagine per poter scegliere, ~75.

## Stile comune (da anteporre a ogni prompt)

> Flat vector illustration, no outlines, soft subtle shading, transparent
> background, isolated object with no scene or ground shadow. Deep navy
> `#0C1B29` device bodies, clean white screens, warm peach skin tone, yellow
> `#FDB312` and red `#FD292C` accents only. Modern Italian SaaS brand
> illustration, calm and precise, not playful. Empty white rectangle on the
> device screen, no text, no letters, no numbers, no QR code anywhere.

## I 30 prompt

### Pagine statiche

| file | aspect | prompt (scena) |
|---|---|---|
| `home` | 4:3 | open laptop seen from the front, lid slightly tilted, large empty white screen |
| `genera` | 3:4 | one hand holding a vertical smartphone upright, screen blank and white |
| `generatore` | 3:4 | a smartphone leaning against a printed paper tag with a rounded corner |
| `personalizza` | 4:3 | a smartphone beside a colour palette fan and a designer's brush |
| `contatti` | 4:3 | a laptop and a smartphone side by side with a headset resting between them |
| `chi-siamo` | 4:3 | three simplified people standing together looking at one large screen |

### Tipi di QR — illustrazione già esistente

| file | aspect | prompt (scena) |
|---|---|---|
| `sito-web` | 3:4 | floating browser window with a rounded address bar, empty white content area |
| `wifi` | 3:4 | home wi-fi router with three concentric signal arcs, smartphone beside it |
| `vcard` | 3:4 | a hand offering a business card, a smartphone standing behind it |
| `email` | 3:4 | an open envelope with a folded letter sliding out, smartphone beside it |
| `whatsapp` | 3:4 | one hand holding a smartphone, two rounded chat bubbles floating out of it |
| `posizione` | 3:4 | a rounded map pin standing on a simplified folded map, smartphone beside it |
| `sms` | 3:4 | a smartphone with two short message bubbles stacked on the screen edge |
| `app-store` | 3:4 | a single smartphone with a rounded app tile and a download arrow above it |
| `pdf` | 3:4 | a stack of document pages with one curled corner, smartphone leaning on it |
| `immagine` | 3:4 | a framed photo card and a smartphone showing an image gallery grid |
| `piu-links` | 3:4 | a smartphone with four stacked rounded link buttons on the screen |
| `link-social` | 3:4 | a smartphone surrounded by six small blank rounded app tiles floating around it |
| `instagram` | 3:4 | a simplified camera body beside a vertical smartphone |
| `facebook` | 3:4 | a smartphone with a rounded reaction bubble floating above the screen |
| `youtube` | 3:4 | a wide video screen with a large rounded play triangle, smartphone beside it |
| `tiktok` | 3:4 | a vertical smartphone with two music notes floating out of the top |
| `pinterest` | 3:4 | a moodboard grid of four rounded cards of different heights, smartphone beside |

### Tipi senza illustrazione — oggi ripiegano su `generatore`

| file | aspect | prompt (scena) |
|---|---|---|
| `telefono` | 3:4 | a smartphone with an incoming-call bubble and a rounded handset icon shape |
| `recensioni` | 3:4 | five rounded stars in a row floating above a smartphone |
| `evento` | 3:4 | a torn admission ticket with a rounded notch, a small calendar page behind |
| `testo` | 3:4 | a sheet of paper with simplified grey text lines, smartphone leaning on it |
| `linkedin` | 3:4 | a professional badge on a lanyard beside a vertical smartphone |
| `business-page` | 3:4 | a simplified shopfront with an awning and a smartphone in front |
| `coupon` | 3:4 | a discount voucher with a dashed tear line and a rounded corner cut |

## Dopo la generazione

1. Scaricare i PNG e verificare il canale alpha (sfondo davvero trasparente).
2. Comporre il QR vero e, dove serve, il logo del marchio, con uno script che
   riusa `renderSvg` di `@qrv/core` e `BRAND_LOGOS`.
3. Ritagliare al contenuto (bounding box alpha) e convertire in WebP.
4. Sostituire in `apps/web/public/hero/` mantenendo gli stessi nomi file.
5. Aggiungere i 7 nuovi nomi a `apps/web/src/components/site/heroArtNames.ts`,
   così quelle pagine smettono di ripiegare su `generatore`.

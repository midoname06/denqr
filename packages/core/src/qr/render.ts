import { EYE_PARTS, type EyeBallShape, type EyeFrameShape, type QrDesign } from './design.js';
import { isEyeCell, type QrMatrix } from './matrix.js';

/**
 * Renderer SVG unico.
 *
 * È la stessa funzione usata dalla preview nel browser e dall'export sul
 * server: preview e file scaricato sono identici per costruzione. Le forme
 * (dots, rounded, classy, bars; occhi square/rounded/circle/leaf) riprendono
 * quelle disegnate nella FASE 1 in `QrPreview.tsx`.
 */

export interface RenderOptions {
  /** Lato dell'immagine in pixel. Se omesso l'SVG resta scalabile. */
  size?: number;
  /** Identificatore univoco per gradienti e clip path (deve essere stabile). */
  idPrefix?: string;
  /** Esclude la cornice: usato quando la cornice la disegna il layout. */
  omitFrame?: boolean;
}

export function renderSvg(
  matrix: QrMatrix,
  design: QrDesign,
  options: RenderOptions = {},
): string {
  const { cells, size: n } = matrix;
  const quiet = design.margin;
  const total = n + quiet * 2;
  const uid = options.idPrefix ?? 'qr';

  // Geometria della cornice: quanto spazio aggiunge attorno al codice.
  const frame = options.omitFrame ? 'none' : design.frame;
  const box = frameBox(frame, design.frameText, total);
  const viewW = total + box.left + box.right;
  const viewH = total + box.top + box.bottom;

  const fill = design.gradient ? `url(#${uid}-grad)` : design.foreground;
  const eyeFill = design.eyeColor ?? fill;

  const parts: string[] = [];

  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewW} ${viewH}"` +
      (options.size ? ` width="${options.size}" height="${Math.round((options.size * viewH) / viewW)}"` : '') +
      // `crispEdges` va bene per i moduli quadrati, ma seghetta cerchi,
      // stelle e rombi: per quelli serve l'antialiasing.
      ` shape-rendering="${design.pattern === 'square' ? 'crispEdges' : 'geometricPrecision'}" role="img" aria-label="QR Code">`,
  );

  // ------------------------------------------------------------- defs --
  parts.push('<defs>');
  if (design.gradient) {
    parts.push(
      design.gradientDirection === 'radial'
        ? `<radialGradient id="${uid}-grad"><stop offset="0%" stop-color="${design.foreground}"/><stop offset="100%" stop-color="${design.gradient}"/></radialGradient>`
        : `<linearGradient id="${uid}-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${design.foreground}"/><stop offset="100%" stop-color="${design.gradient}"/></linearGradient>`,
    );
  }
  if (design.frameGradient) {
    parts.push(
      `<linearGradient id="${uid}-frame-grad" x1="0" y1="0" x2="1" y2="1">` +
        `<stop offset="0%" stop-color="${design.frameColor}"/>` +
        `<stop offset="100%" stop-color="${design.frameGradient}"/></linearGradient>`,
    );
  }
  parts.push('</defs>');

  // -------------------------------------------------------- sfondo --
  if (design.background !== 'transparent') {
    parts.push(`<rect width="${viewW}" height="${viewH}" fill="${design.background}"/>`);
  }

  // ------------------------------------------- cornice (sotto al codice) --
  parts.push(frameBackdrop(frame, design, box, total, viewW, viewH, uid));

  // -------------------------------------------------------- moduli --
  parts.push(`<g transform="translate(${box.left + quiet} ${box.top + quiet})">`);

  const logoHole = design.logo ? logoBounds(n, design.logoSize) : null;

  for (let r = 0; r < n; r++) {
    const row = cells[r]!;
    for (let c = 0; c < n; c++) {
      if (!row[c]) continue;
      // I moduli sotto al logo non vengono disegnati: la correzione d'errore
      // li ricostruisce e l'immagine resta pulita.
      if (logoHole && r >= logoHole.from && r <= logoHole.to && c >= logoHole.from && c <= logoHole.to) {
        continue;
      }

      // I moduli dei mirini non si disegnano uno per uno: i tre occhi sono
      // disegnati come forme intere subito dopo il ciclo.
      if (isEyeCell(r, c, n)) continue;
      parts.push(dataModule(r, c, design, fill, cells));
    }
  }

  // ----------------------------------------------------- occhi (mirini) --
  for (const [row, col] of [
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ] as const) {
    parts.push(eyeShape(row, col, design.eyeStyle, eyeFill));
  }

  parts.push('</g>');

  // ---------------------------------------------------------- logo --
  if (design.logo && logoHole) {
    const pad = 0.6;
    // Stesso spostamento dei moduli (spazio della cornice + zona di silenzio):
    // senza `box.left/top` con una cornice il logo finiva fuori centro.
    const x = box.left + quiet + logoHole.from - pad;
    const y = box.top + quiet + logoHole.from - pad;
    const side = logoHole.to - logoHole.from + 1 + pad * 2;
    parts.push(
      `<rect x="${round(x)}" y="${round(y)}" width="${round(side)}" height="${round(side)}" rx="${round(side * 0.16)}" fill="${design.background === 'transparent' ? '#FFFFFF' : design.background}"/>`,
    );
    parts.push(
      `<image href="${escapeAttr(design.logo)}" x="${round(x + pad)}" y="${round(y + pad)}" width="${round(side - pad * 2)}" height="${round(side - pad * 2)}" preserveAspectRatio="xMidYMid meet"/>`,
    );
  }

  // ------------------------------------------ cornice (sopra al codice) --
  parts.push(frameOverlay(frame, design, box, total, viewW, viewH));

  parts.push('</svg>');
  return parts.join('');
}

/* ------------------------------------------------------------------ moduli -- */

function dataModule(
  r: number,
  c: number,
  design: QrDesign,
  fill: string,
  cells: readonly (readonly boolean[])[],
): string {
  /** Modulo acceso? Fuori matrice conta come spento. */
  const on = (row: number, col: number): boolean => cells[row]?.[col] === true;
  const cx = c + 0.5;
  const cy = r + 0.5;

  switch (design.pattern) {
    case 'dots':
      return `<circle cx="${cx}" cy="${cy}" r="0.42" fill="${fill}"/>`;
    case 'rounded':
      return `<rect x="${c + 0.04}" y="${r + 0.04}" width="0.92" height="0.92" rx="0.34" fill="${fill}"/>`;
    case 'classy':
      return `<rect x="${c + 0.05}" y="${r + 0.05}" width="0.9" height="0.9" rx="0.45" ry="0.12" fill="${fill}"/>`;
    case 'bars':
      return `<rect x="${c + 0.2}" y="${r}" width="0.6" height="1" rx="0.3" fill="${fill}"/>`;

    // Stella a quattro punte: rombo con i lati concavi.
    case 'stars':
      return (
        `<path d="M ${cx} ${r} Q ${cx + 0.09} ${cy - 0.09} ${c + 1} ${cy}` +
        ` Q ${cx + 0.09} ${cy + 0.09} ${cx} ${r + 1}` +
        ` Q ${cx - 0.09} ${cy + 0.09} ${c} ${cy}` +
        ` Q ${cx - 0.09} ${cy - 0.09} ${cx} ${r} Z" fill="${fill}"/>`
      );

    // Quadratini smussati ben staccati fra loro.
    case 'pixel':
      return `<rect x="${c + 0.14}" y="${r + 0.14}" width="0.72" height="0.72" rx="0.22" fill="${fill}"/>`;

    // Percorsi continui: al modulo si saldano i ponti verso i vicini a
    // destra e in basso, così le sequenze diventano tracciati.
    case 'maze': {
      const shapes = [
        `<rect x="${c + 0.16}" y="${r + 0.16}" width="0.68" height="0.68" rx="0.34" fill="${fill}"/>`,
      ];
      if (on(r, c + 1)) {
        shapes.push(`<rect x="${cx}" y="${r + 0.16}" width="0.5" height="0.68" fill="${fill}"/>`);
      }
      if (on(r + 1, c)) {
        shapes.push(`<rect x="${c + 0.16}" y="${cy}" width="0.68" height="0.5" fill="${fill}"/>`);
      }
      return shapes.join('');
    }

    // Cerchi leggermente sovrapposti: i moduli adiacenti si fondono in
    // macchie organiche invece di restare punti isolati.
    case 'floral':
      return `<circle cx="${cx}" cy="${cy}" r="0.56" fill="${fill}"/>`;

    // Rombo (quadrato ruotato di 45°).
    case 'diamond':
      return `<path d="M ${cx} ${r + 0.04} L ${c + 0.96} ${cy} L ${cx} ${r + 0.96} L ${c + 0.04} ${cy} Z" fill="${fill}"/>`;

    default:
      return `<rect x="${c}" y="${r}" width="1" height="1" fill="${fill}"/>`;
  }
}

/**
 * Un occhio intero: cornice esterna 7×7 (con il buco 5×5) più pallino
 * centrale 3×3. Disegnarlo come forma unica — invece che modulo per
 * modulo — è ciò che permette anelli tondi, foglie e stelle: un cerchio
 * non si ottiene arrotondando 49 quadratini.
 *
 * `r` e `c` sono l'angolo alto-sinistra del mirino.
 */
function eyeShape(r: number, c: number, eyeStyle: QrDesign['eyeStyle'], fill: string): string {
  const { frame, ball } = EYE_PARTS[eyeStyle];

  // Cornice: forma piena 7×7 meno il buco 5×5 al centro (fill-rule evenodd).
  const outer = eyeOutline(frame, c, r, 7);
  const hole = eyeOutline(frame === 'dotted' ? 'square' : frame, c + 1, r + 1, 5, true);
  const frameSvg =
    frame === 'dotted'
      ? dottedFrame(r, c, fill)
      : `<path d="${outer} ${hole}" fill-rule="evenodd" fill="${fill}"/>`;

  // Pallino centrale 3×3.
  const ballSvg = `<path d="${eyeOutline(ball, c + 2, r + 2, 3)}" fill="${fill}"/>`;

  return frameSvg + ballSvg;
}

/**
 * Contorno di un quadrato `side`×`side` con l'angolo alto-sinistra in
 * (x, y), nella forma richiesta. `reverse` inverte il senso di percorrenza:
 * serve al buco interno della cornice con `fill-rule="evenodd"`.
 */
function eyeOutline(
  shape: EyeFrameShape | EyeBallShape,
  x: number,
  y: number,
  side: number,
  reverse = false,
): string {
  const x2 = x + side;
  const y2 = y + side;
  const cx = x + side / 2;
  const cy = y + side / 2;

  switch (shape) {
    case 'circle': {
      const rad = side / 2;
      // Due archi: un cerchio completo, con verso opposto se è il buco.
      const sweep = reverse ? 0 : 1;
      return (
        `M ${x} ${cy} A ${rad} ${rad} 0 0 ${sweep} ${x2} ${cy}` +
        ` A ${rad} ${rad} 0 0 ${sweep} ${x} ${cy} Z`
      );
    }

    case 'star': {
      // Quadrato con i lati concavi (stella a quattro punte). La concavità
      // resta lieve di proposito: è la mezzeria dell'occhio il punto dove
      // lo scanner misura il rapporto 1:1:3:1:1, e incurvando troppo i lati
      // l'anello si assottiglia proprio lì e il mirino non viene più
      // riconosciuto (verificato con check-patterns.ts).
      const k = side * 0.1;
      return reverse
        ? `M ${x} ${y} Q ${cx} ${y + k} ${x2} ${y} Q ${x2 - k} ${cy} ${x2} ${y2}` +
            ` Q ${cx} ${y2 - k} ${x} ${y2} Q ${x + k} ${cy} ${x} ${y} Z`
        : `M ${x} ${y} Q ${x + k} ${cy} ${x} ${y2} Q ${cx} ${y2 - k} ${x2} ${y2}` +
            ` Q ${x2 - k} ${cy} ${x2} ${y} Q ${cx} ${y + k} ${x} ${y} Z`;
    }

    default: {
      // Tutte le altre forme sono un rettangolo con raggi diversi per angolo.
      const rad = side * (shape === 'rounded' ? 0.18 : shape === 'rounded-lg' ? 0.32 : 0.5);
      const corners =
        shape === 'square'
          ? [0, 0, 0, 0]
          : shape === 'leaf'
            ? [rad, 0, rad, 0] // angoli alto-sx e basso-dx
            : shape === 'leaf-mirror'
              ? [0, rad, 0, rad]
              : shape === 'drop'
                ? [rad, rad, rad, 0]
                : [rad, rad, rad, rad];
      return roundedRectPath(x, y, side, corners as [number, number, number, number], reverse);
    }
  }
}

/** Rettangolo con raggio indipendente per angolo: [alto-sx, alto-dx, basso-dx, basso-sx]. */
function roundedRectPath(
  x: number,
  y: number,
  side: number,
  [tl, tr, br, bl]: [number, number, number, number],
  reverse: boolean,
): string {
  const x2 = x + side;
  const y2 = y + side;
  const forward =
    `M ${x + tl} ${y}` +
    ` L ${x2 - tr} ${y}${tr ? ` A ${tr} ${tr} 0 0 1 ${x2} ${y + tr}` : ''}` +
    ` L ${x2} ${y2 - br}${br ? ` A ${br} ${br} 0 0 1 ${x2 - br} ${y2}` : ''}` +
    ` L ${x + bl} ${y2}${bl ? ` A ${bl} ${bl} 0 0 1 ${x} ${y2 - bl}` : ''}` +
    ` L ${x} ${y + tl}${tl ? ` A ${tl} ${tl} 0 0 1 ${x + tl} ${y}` : ''} Z`;

  if (!reverse) return forward;

  // Stesso contorno percorso al contrario (serve per il buco evenodd).
  return (
    `M ${x + tl} ${y}` +
    `${tl ? ` A ${tl} ${tl} 0 0 0 ${x} ${y + tl}` : ` L ${x} ${y}`}` +
    ` L ${x} ${y2 - bl}${bl ? ` A ${bl} ${bl} 0 0 0 ${x + bl} ${y2}` : ''}` +
    ` L ${x2 - br} ${y2}${br ? ` A ${br} ${br} 0 0 0 ${x2} ${y2 - br}` : ''}` +
    ` L ${x2} ${y + tr}${tr ? ` A ${tr} ${tr} 0 0 0 ${x2 - tr} ${y}` : ''} Z`
  );
}

/** Cornice fatta di puntini invece che di una linea continua. */
function dottedFrame(r: number, c: number, fill: string): string {
  const dots: string[] = [];
  for (let i = 0; i < 7; i++) {
    for (const [dr, dc] of [
      [0, i],
      [6, i],
      [i, 0],
      [i, 6],
    ] as const) {
      dots.push(`<circle cx="${c + dc + 0.5}" cy="${r + dr + 0.5}" r="0.42" fill="${fill}"/>`);
    }
  }
  return dots.join('');
}

/* ----------------------------------------------------------------- cornici -- */

export interface FrameBox {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Spazio (in moduli) che ogni cornice aggiunge attorno al codice. */
/**
 * Un occhio da solo, come glifo isolato.
 *
 * Serve alla galleria "Occhi" del pannello di personalizzazione: lì il
 * riquadro deve mostrare *la forma dell'occhio*, non un QR in miniatura —
 * a 60px due stili simili (quadrato vs quadrato-punto) in un codice intero
 * sono indistinguibili, isolati si leggono a colpo d'occhio.
 *
 * La viewBox è 7×7 perché è esattamente la dimensione di un mirino nello
 * standard: anello 1 + vuoto 1 + pupilla 3 + vuoto 1 + anello 1.
 */
export function renderEyeSvg(eyeStyle: QrDesign['eyeStyle'], color = '#0C1B29'): string {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 7"' +
    ' shape-rendering="geometricPrecision" role="img" aria-label="Stile degli occhi">' +
    eyeShape(0, 0, eyeStyle, color) +
    '</svg>'
  );
}

/** Raggi dei lobi del blob: fissi, così lo stesso design dà sempre lo stesso file. */
const RAGGI_BLOB = [1, 0.9, 1.06, 0.93, 1.02, 0.88, 1.05, 0.95] as const;
const LOBO_MINIMO = Math.min(...RAGGI_BLOB);

/** Margini fissi dell'etichetta dentro alle cornici circolari. */
const RESPIRO_SOPRA_ETICHETTA = 1; // fra il bordo del codice e il testo
const RESPIRO_SOTTO_ETICHETTA = 1.5; // fra il testo e il tratto del cerchio
/* Le cornici tonde hanno una banda più alta delle altre (9 contro 7): sulla
   corda stretta di un cerchio il testo si legge peggio a parità di banda, e
   qui c'è comunque il margine per farlo più grande senza uscire dal bordo. */
const ALTEZZA_ETICHETTA_CERCHIO = 9;

export function frameBox(frame: QrDesign["frame"], text: string, total: number): FrameBox {
  /* L'altezza della banda non dipende più dal testo.
     Prima era 0 con il testo vuoto: le cornici fatte *solo* di etichetta
     ("Etichetta", "Etichetta sopra", "Pill", "Nastro") non riservavano
     spazio e `frameOverlay` usciva subito, quindi selezionarle non produceva
     alcun cambiamento — la cornice sembrava non funzionare. Ora la banda c'è
     sempre: senza testo resta una fascia piena, che è comunque una cornice. */
  const label = 7;
  const bordo = Math.max(2, total * 0.05);

  switch (frame) {
    case 'bottom':
    case 'badge':
    case 'ribbon':
      return { top: 0, right: 0, bottom: label, left: 0 };
    case 'top':
      return { top: label, right: 0, bottom: 0, left: 0 };
    case 'bottom-arrow':
      return { top: 0, right: 0, bottom: label + 1.5, left: 0 };
    case 'scan':
      /* Le parentesi stanno sul codice, ma l'etichetta va sotto e vuole il
         suo spazio: senza, il testo che l'utente scrive verrebbe ignorato.
         È l'unica cornice in cui la banda resta condizionata al testo: qui
         l'etichetta è un'aggiunta alle parentesi, non la cornice stessa, e
         senza scritta riservare spazio lascerebbe solo un vuoto. */
      return { top: 0, right: 0, bottom: text.trim() ? label : 0, left: 0 };
    case 'outline':
      return { top: bordo, right: bordo, bottom: bordo, left: bordo };
    case 'outline-bottom':
    case 'card':
      return { top: bordo, right: bordo, bottom: bordo + label, left: bordo };
    case 'card-top':
      return { top: bordo + label, right: bordo, bottom: bordo, left: bordo };

    case 'blob': {
      // Il blob è irregolare: il lobo più corto (0.88 del raggio) deve
      // comunque contenere la diagonale del codice, e sotto deve restare
      // spazio per l'etichetta.
      const perDiagonale = ((total * Math.SQRT2) / 2 + 1.5) / LOBO_MINIMO - total / 2;
      const pad = Math.max(perDiagonale, label ? label + 1 : 0);
      return { top: pad, right: pad, bottom: pad, left: pad };
    }
    case 'circle-solid':
    case 'circle-ring':
    case 'circle-dotted':
    case 'circle': {
      // Tre vincoli, non due: il codice deve starci dentro (mezza diagonale),
      // l'etichetta deve stare in altezza con un margine vero sopra e sotto
      // — e deve anche starci in LARGHEZZA. Il terzo è quello che mancava:
      // vicino al bordo basso del cerchio la corda si restringe in fretta,
      // quindi bastava un margine verticale minimo per infilare il testo in
      // una fetta larghissima due dita, e il font veniva schiacciato a
      // illeggibile per starci (misurato: 0.9px di corpo su un cerchio da
      // 52 unità). Si calcola invece il raggio che dà al testo una corda
      // larga abbastanza per un corpo leggibile, e si prende il più grande
      // fra i tre vincoli.
      const perDiagonale = (total * Math.SQRT2) / 2 + 1.5 - total / 2;
      let pad = perDiagonale;
      if (label) {
        const alt = ALTEZZA_ETICHETTA_CERCHIO;
        pad = Math.max(pad, RESPIRO_SOPRA_ETICHETTA + alt + RESPIRO_SOTTO_ETICHETTA);
        // Stessa geometria di `labelNelCerchio`: il bordo inferiore
        // dell'etichetta dista dal centro del cerchio `dyBordo`, a
        // prescindere dal raggio (dipende solo da `total`). Da lì si
        // ricava il raggio che serve per una corda di larghezza `target`.
        const dyBordo = total / 2 + RESPIRO_SOPRA_ETICHETTA + alt;
        const corpoBuono = alt * 0.34; // leggibile senza dover ingigantire il cerchio
        const larghezzaTarget = alt * 0.5 + text.trim().length * 0.62 * corpoBuono;
        const semiCordaTarget = larghezzaTarget / (2 * 0.88);
        const raggioServe = Math.sqrt(dyBordo * dyBordo + semiCordaTarget * semiCordaTarget);
        pad = Math.max(pad, raggioServe + 0.6 - total / 2);
      }
      return { top: pad, right: pad, bottom: pad, left: pad };
    }
    default:
      return { top: 0, right: 0, bottom: 0, left: 0 };
  }
}

/** Parte della cornice disegnata SOTTO il codice (riempimenti, contorni). */
function frameBackdrop(
  frame: QrDesign['frame'],
  design: QrDesign,
  box: FrameBox,
  total: number,
  viewW: number,
  viewH: number,
  uid: string,
): string {
  // Con `frameGradient` la cornice usa una sfumatura fra i due colori;
  // il gradiente è definito nei `defs` accanto a quello dei moduli.
  const c = design.frameGradient ? `url(#${uid}-frame-grad)` : design.frameColor;

  switch (frame) {
    case 'outline':
    case 'outline-bottom':
      return (
        `<rect x="${box.left / 2}" y="${box.top / 2}" width="${viewW - box.left}" height="${viewH - box.top}"` +
        ` rx="${box.left}" fill="none" stroke="${c}" stroke-width="${box.left / 2}"/>`
      );

    case 'card':
    case 'card-top': {
      // Il codice ha bisogno di una zona di silenzio chiara: sopra la card
      // colorata va un riquadro del colore di sfondo, altrimenti il margine
      // resta scuro e lo scanner fatica a isolare il codice.
      const chiaro = design.background === 'transparent' ? '#FFFFFF' : design.background;
      return (
        `<rect width="${viewW}" height="${viewH}" rx="${box.left}" fill="${c}"/>` +
        `<rect x="${box.left}" y="${box.top}" width="${total}" height="${total}" rx="${box.left / 2}" fill="${chiaro}"/>`
      );
    }

    case 'blob': {
      // Macchia organica: cerchio coi raggi variati, chiuso con Bézier
      // cubiche tangenti alla circonferenza — così i lobi restano morbidi
      // invece di formare punte. I raggi sono fissi, non casuali: lo stesso
      // design deve produrre sempre lo stesso file.
      const chiaro = design.background === 'transparent' ? '#FFFFFF' : design.background;
      const cx = viewW / 2;
      const cy = box.top + total / 2;
      const base = viewW / 2;
      const raggi = RAGGI_BLOB;
      const n = raggi.length;
      const passo = (Math.PI * 2) / n;
      // lunghezza della maniglia per approssimare un arco con una cubica
      const k = (4 / 3) * Math.tan(passo / 4);
      const punto = (i: number) => {
        const a = i * passo - Math.PI / 2;
        const r = base * raggi[((i % n) + n) % n]!;
        return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, a, r };
      };
      let d = '';
      for (let i = 0; i < n; i++) {
        const p0 = punto(i);
        const p1 = punto(i + 1);
        const c1x = p0.x - Math.sin(p0.a) * p0.r * k;
        const c1y = p0.y + Math.cos(p0.a) * p0.r * k;
        const c2x = p1.x + Math.sin(p1.a) * p1.r * k;
        const c2y = p1.y - Math.cos(p1.a) * p1.r * k;
        if (i === 0) d += `M ${round(p0.x)} ${round(p0.y)}`;
        d += ` C ${round(c1x)} ${round(c1y)} ${round(c2x)} ${round(c2y)} ${round(p1.x)} ${round(p1.y)}`;
      }
      d += ' Z';
      return (
        `<path d="${d}" fill="${c}"/>` +
        `<rect x="${box.left}" y="${box.top}" width="${total}" height="${total}" rx="${round(total * 0.04)}" fill="${chiaro}"/>`
      );
    }

    case 'circle-solid': {
      const chiaro = design.background === 'transparent' ? '#FFFFFF' : design.background;
      const r = Math.min(viewW, total + box.top + box.bottom) / 2;
      return (
        `<circle cx="${viewW / 2}" cy="${box.top + total / 2}" r="${round(r)}" fill="${c}"/>` +
        `<rect x="${box.left}" y="${box.top}" width="${total}" height="${total}" fill="${chiaro}"/>`
      );
    }

    case 'circle-ring': {
      const r = Math.min(viewW, total + box.top + box.bottom) / 2;
      const sp = Math.max(1.5, total * 0.06);
      return (
        `<circle cx="${viewW / 2}" cy="${box.top + total / 2}" r="${round(r - sp / 2)}"` +
        ` fill="none" stroke="${c}" stroke-width="${round(sp)}"/>`
      );
    }

    case 'circle-dotted': {
      // Cerchio punteggiato: `stroke-dasharray` con capo tondo, così i
      // trattini diventano pallini regolari lungo tutta la circonferenza.
      const r = Math.min(viewW, total + box.top + box.bottom) / 2 - 1;
      const passo = (2 * Math.PI * r) / 42;
      return (
        `<circle cx="${viewW / 2}" cy="${box.top + total / 2}" r="${round(r)}"` +
        ` fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"` +
        ` stroke-dasharray="0.01 ${round(passo)}"/>`
      );
    }

    case 'circle': {
      const r = Math.min(viewW, total + box.top + box.bottom) / 2;
      return (
        `<circle cx="${viewW / 2}" cy="${box.top + total / 2}" r="${r - 0.6}"` +
        ` fill="none" stroke="${c}" stroke-width="1.2"/>`
      );
    }

    default:
      return '';
  }
}

/** Parte della cornice disegnata SOPRA il codice (mirino, etichette). */
function frameOverlay(
  frame: QrDesign['frame'],
  design: QrDesign,
  box: FrameBox,
  total: number,
  viewW: number,
  viewH: number,
): string {
  const c = design.frameColor;
  /* Le cornici che disegnano l'etichetta come elemento a sé possono avere un
     secondo colore: è quello che nel riferimento compare come campo in più
     sotto al primo. Senza, l'etichetta resta del colore della cornice. */
  const cEtichetta = design.frameSecondary ?? c;
  const testo = design.frameText.trim();
  /* Nessuna uscita anticipata sul testo vuoto: la cornice si deve vedere
     comunque, altrimenti sceglierla non ha alcun effetto visibile. Senza
     testo si disegnano bande e sagome, e si omette solo la scritta. */

  const h = 7;
  const font = `${design.frameFont}, Helvetica, Arial, sans-serif`;
  /* Su una banda chiara (giallo, ambra, verde acido) il testo bianco
     sparisce: l'inchiostro segue la luminanza del colore della cornice. */
  const suBanda = testoSuFondo(c);
  /**
   * Etichetta di testo centrata in una banda. `altezza` di default è quella
   * comune a quasi tutte le cornici (7); le tonde ne passano una propria,
   * più alta, per un corpo più leggibile sulla corda stretta di un cerchio.
   */
  const label = (x: number, y: number, w: number, colore: string, altezza = h): string => {
    // L'SVG non manda a capo né rimpicciolisce da solo: con un testo lungo
    // (il default "SCANSIONA QUI" è di 13 caratteri) le lettere uscirebbero
    // dalla banda. Si stima la larghezza dai caratteri e si riduce il corpo
    // quanto basta per stare dentro.
    if (!testo) return ''; // banda sì, scritta no
    const utile = w - altezza * 0.5;
    const perCarattere = 0.62; // larghezza media di un carattere grassetto
    /* `frameTextSize` ingrandisce o rimpicciolisce la scritta, ma la larghezza
       della banda resta il limite: un testo lungo non esce mai. */
    const corpo = Math.min(altezza * 0.46 * (design.frameTextSize ?? 1), utile / Math.max(1, testo.length * perCarattere));
    /* Colore scelto dall'utente; senza, quello automatico della cornice. */
    const inchiostro = design.frameTextColor ?? colore;
    return (
      `<text x="${x + w / 2}" y="${y + altezza / 2}" text-anchor="middle" dominant-baseline="central"` +
      ` font-family="${escapeAttr(font)}" font-size="${round(corpo)}" font-weight="700"` +
      ` letter-spacing="${round(corpo * 0.06)}" fill="${inchiostro}">${escapeText(testo)}</text>`
    );
  };

  /**
   * Etichetta dei cerchi: sta a un margine fisso (`RESPIRO_SOPRA_ETICHETTA`)
   * sotto al codice, mai schiacciata contro l'arco. Larga quanto la corda
   * del cerchio calcolata al suo BORDO INFERIORE, non al centro verticale:
   * è lì che il cerchio si restringe di più, quindi è la corda più stretta
   * a decidere quanto testo ci sta — usare quella del centro lo rendeva più
   * largo del dovuto e gli angoli finivano fuori dal cerchio, tagliati dal
   * tratto (il difetto segnalato: il testo "troppo giù", a ridosso del
   * bordo anziché dentro con margine).
   */
  const labelNelCerchio = (colore: string): string => {
    const altezza = ALTEZZA_ETICHETTA_CERCHIO;
    const raggio = viewW / 2 - 0.6;
    const y = box.top + total + RESPIRO_SOPRA_ETICHETTA;
    const centroY = box.top + total / 2;
    const dyBordoInferiore = y + altezza - centroY;
    const semiCorda =
      Math.abs(dyBordoInferiore) < raggio
        ? Math.sqrt(raggio * raggio - dyBordoInferiore * dyBordoInferiore)
        : raggio * 0.5;
    const larghezza = Math.max(altezza, semiCorda * 2 * 0.88);
    return label((viewW - larghezza) / 2, y, larghezza, colore, altezza);
  };

  switch (frame) {
    case 'scan':
      /* Parentesi angolari più etichetta sotto. Il testo qui poggia sullo
         sfondo della pagina, non su una banda piena: va scritto col colore
         della cornice, come per anello e cerchio punteggiato. */
      return scanBrackets(total, c) + (testo ? label(0, total, viewW, cEtichetta) : '');

    case 'bottom':
      return `<rect x="0" y="${total}" width="${viewW}" height="${h}" rx="0.8" fill="${cEtichetta}"/>${label(0, total, viewW, testoSuFondo(cEtichetta))}`;

    case 'top':
      return `<rect x="0" y="0" width="${viewW}" height="${h}" rx="0.8" fill="${cEtichetta}"/>${label(0, 0, viewW, testoSuFondo(cEtichetta))}`;

    case 'badge': {
      const w = viewW * 0.7;
      const x = viewW * 0.15;
      return `<rect x="${x}" y="${total}" width="${w}" height="${h}" rx="${h / 2}" fill="${cEtichetta}"/>${label(x, total, w, testoSuFondo(cEtichetta))}`;
    }

    case 'bottom-arrow': {
      const y = total + 1.5;
      const punta = viewW / 2;
      return (
        `<path d="M ${punta - 2.2} ${y} L ${punta} ${y - 1.5} L ${punta + 2.2} ${y} Z" fill="${cEtichetta}"/>` +
        `<rect x="0" y="${y}" width="${viewW}" height="${h}" rx="0.8" fill="${cEtichetta}"/>${label(0, y, viewW, testoSuFondo(cEtichetta))}`
      );
    }

    case 'ribbon': {
      const w = viewW * 0.84;
      const x = (viewW - w) / 2;
      const tacca = 1.6;
      return (
        `<path d="M ${x} ${total} L ${x + w} ${total} L ${x + w} ${total + h} L ${x + w / 2} ${total + h - tacca}` +
        ` L ${x} ${total + h} Z" fill="${cEtichetta}"/>${label(x, total, w, testoSuFondo(cEtichetta))}`
      );
    }

    case 'outline-bottom':
      return `<rect x="${box.left}" y="${total + box.top}" width="${total}" height="${h}" rx="0.8" fill="${cEtichetta}"/>${label(box.left, total + box.top, total, testoSuFondo(cEtichetta))}`;

    case 'card':
      return label(0, viewH - box.bottom, viewW, suBanda);

    case 'blob':
      return labelNelCerchio(suBanda);

    case 'card-top':
      return label(0, 0, viewW, suBanda);

    case 'circle-solid':
      // Dentro al cerchio pieno: il testo sta sul colore della cornice.
      return labelNelCerchio(suBanda);

    case 'circle-ring':
    case 'circle-dotted':
      // Anello e punteggiato lasciano lo sfondo scoperto: il testo va scritto
      // col colore della cornice, non in negativo.
      return labelNelCerchio(cEtichetta);

    case 'circle':
      return labelNelCerchio(cEtichetta);

    default:
      return '';
  }
}

/** Le quattro parentesi angolari rosse dell'anteprima nei mockup. */
/**
 * Inchiostro leggibile su un fondo pieno.
 *
 * Le bande delle cornici prendono il colore scelto dall'utente, che può
 * essere chiarissimo: la luminanza relativa (WCAG) decide se scrivere in
 * bianco o nell'inchiostro scuro del design system.
 */
function testoSuFondo(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return '#FFFFFF';
  const v = parseInt(m[1]!, 16);
  const canale = (b: number) => {
    const x = ((v >> b) & 0xff) / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  const luminanza = 0.2126 * canale(16) + 0.7152 * canale(8) + 0.0722 * canale(0);
  return luminanza > 0.45 ? '#0C1B29' : '#FFFFFF';
}

function scanBrackets(total: number, color: string): string {
  const len = Math.max(3, total * 0.12);
  const w = Math.max(0.5, total * 0.022);
  const off = w / 2;
  const max = total - off;
  const line = (x1: number, y1: number, x2: number, y2: number) =>
    `<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" stroke="${color}" stroke-width="${round(w)}" stroke-linecap="round"/>`;
  return [
    line(off, off, off + len, off),
    line(off, off, off, off + len),
    line(max - len, off, max, off),
    line(max, off, max, off + len),
    line(off, max - len, off, max),
    line(off, max, off + len, max),
    line(max - len, max, max, max),
    line(max, max - len, max, max),
  ].join('');
}

function logoBounds(n: number, ratio: number): { from: number; to: number } {
  let span = Math.max(3, Math.round(n * ratio));
  // Stessa parità del lato: così lo spazio a sinistra e a destra è identico
  // e il logo sta davvero al centro (con differenza dispari slittava di mezzo modulo).
  if ((n - span) % 2 !== 0) span += 1;
  const from = (n - span) / 2;
  return { from, to: from + span - 1 };
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function escapeText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(value: string): string {
  return escapeText(value).replace(/"/g, '&quot;');
}

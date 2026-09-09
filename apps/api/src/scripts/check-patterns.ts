/**
 * Verifica che ogni stile resti scansionabile, con due criteri diversi
 * perché le due parti del codice vengono lette in modo diverso:
 *
 *  1. MODULI DATI — lo scanner campiona il centro di ogni modulo, quindi
 *     lì il colore deve essere esatto, modulo per modulo.
 *  2. MIRINI (occhi) — non vengono letti modulo per modulo: lo scanner li
 *     individua cercando il rapporto 1:1:3:1:1 lungo le righe e le colonne
 *     che passano per il centro (è l'algoritmo dello standard ISO 18004).
 *     Per questo arrotondare gli angoli di un occhio non rompe niente,
 *     mentre deformarne il centro sì.
 *
 *   pnpm --filter @qrv/api exec tsx src/scripts/check-patterns.ts
 */
import { Resvg } from '@resvg/resvg-js';
import {
  buildMatrix,
  renderSvg,
  parseDesign,
  patternStyles,
  eyeStyles,
  isEyeCell,
  frameStyles,
  frameBox,
} from '@qrv/core';

const matrix = buildMatrix('https://denqr.it/test-pattern', 'medium');
const SCALE = 12;
const QUIET = 2;
const N = matrix.size;

const casi: { etichetta: string; design: Record<string, unknown> }[] = [
  ...patternStyles.map((pattern) => ({
    etichetta: `pattern ${pattern}`,
    design: { pattern, frame: 'none' },
  })),
  ...eyeStyles.map((eyeStyle) => ({
    etichetta: `occhi ${eyeStyle}`,
    design: { eyeStyle, frame: 'none' },
  })),
  // Le cornici spostano il codice e ne colorano il contorno: vanno
  // controllate anche loro (una card colorata dietro alla zona di silenzio
  // basta a rendere il codice difficile da isolare).
  ...frameStyles.map((frame) => ({
    etichetta: `cornice ${frame}`,
    design: { frame, frameText: 'SCAN ME' },
  })),
];

let allOk = true;

for (const caso of casi) {
  const design = parseDesign({ ...caso.design, margin: QUIET });
  const svg = renderSvg(matrix, design, { idPrefix: 'chk' });

  // La cornice sposta il codice dentro all'immagine: per campionare i
  // moduli giusti serve sapere di quanto.
  const total = N + QUIET * 2;
  const box = frameBox(design.frame, design.frameText, total);
  const viewW = total + box.left + box.right;

  const bitmap = new Resvg(svg, {
    fitTo: { mode: 'width', value: Math.round(viewW * SCALE) },
  }).render();
  const w = bitmap.width;
  const rgba = bitmap.pixels;

  // La scala va ricavata dal bitmap, non data per scontata: resvg arrotonda
  // la larghezza a pixel interi, e con una cornice di larghezza frazionaria
  // (il cerchio) l'errore si accumula fino a mezzo modulo sul bordo opposto.
  const scala = w / viewW;

  /** Il pixel al centro del modulo (r, c) è scuro? */
  const scuro = (r: number, c: number): boolean => {
    const px = Math.round((box.left + QUIET + c + 0.5) * scala);
    const py = Math.round((box.top + QUIET + r + 0.5) * scala);
    const i = (py * w + px) * 4;
    return rgba[i]! * 0.299 + rgba[i + 1]! * 0.587 + rgba[i + 2]! * 0.114 < 128;
  };

  // --- 1. moduli dati: devono corrispondere esattamente ---------------
  let datiErrati = 0;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (isEyeCell(r, c, N)) continue;
      if (scuro(r, c) !== matrix.cells[r]![c]) datiErrati++;
    }
  }

  // --- 2. mirini: rapporto 1:1:3:1:1 su riga e colonna centrali -------
  const rapportoOk = (moduli: boolean[]): boolean => {
    // Comprime in sequenze: deve dare scuro,chiaro,scuro,chiaro,scuro
    const run: { on: boolean; len: number }[] = [];
    for (const m of moduli) {
      const last = run[run.length - 1];
      if (last && last.on === m) last.len++;
      else run.push({ on: m, len: 1 });
    }
    if (run.length !== 5) return false;
    if (!run[0]!.on || run[1]!.on || !run[2]!.on || run[3]!.on || !run[4]!.on) return false;
    const unita = (run[0]!.len + run[1]!.len + run[3]!.len + run[4]!.len) / 4;
    // Il blocco centrale vale 3 unità, gli altri 1 — con tolleranza ampia
    // come fa un decoder reale su un'immagine rasterizzata.
    return Math.abs(run[2]!.len - unita * 3) <= unita * 0.6;
  };

  let mirinoErrati = 0;
  for (const [r0, c0] of [
    [0, 0],
    [0, N - 7],
    [N - 7, 0],
  ] as const) {
    const riga = Array.from({ length: 7 }, (_, i) => scuro(r0 + 3, c0 + i));
    const colonna = Array.from({ length: 7 }, (_, i) => scuro(r0 + i, c0 + 3));
    if (!rapportoOk(riga)) mirinoErrati++;
    if (!rapportoOk(colonna)) mirinoErrati++;
  }

  const ok = datiErrati === 0 && mirinoErrati === 0;
  if (!ok) allOk = false;
  console.log(
    `${ok ? '✓' : '✗'} ${caso.etichetta.padEnd(26)}` +
      ` dati: ${datiErrati === 0 ? 'ok' : `${datiErrati} errati`}` +
      ` · mirini: ${mirinoErrati === 0 ? 'rapporto 1:1:3:1:1 ok' : `${mirinoErrati}/6 linee fuori rapporto`}`,
  );
}

console.log(allOk ? '\nOK: tutti gli stili restano leggibili.' : '\nKO: qualche stile compromette la lettura.');
process.exit(allOk ? 0 : 1);

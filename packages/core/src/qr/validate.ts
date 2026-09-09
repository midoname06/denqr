import type { QrDesign } from './design.js';
import type { QrMatrix } from './matrix.js';

/**
 * Controlli di leggibilità mostrati prima del download (punto 11 del brief).
 * Non bloccano mai il salvataggio: segnalano. Solo `severity: 'error'`
 * impedisce l'export, perché il codice risulterebbe davvero inservibile.
 */
export type IssueSeverity = 'error' | 'warning' | 'info';

export interface DesignIssue {
  code: string;
  severity: IssueSeverity;
  /** Messaggio in italiano, pronto per la UI. */
  message: string;
  /** Suggerimento operativo. */
  hint?: string;
}

export interface ValidationResult {
  ok: boolean;
  issues: DesignIssue[];
  /** Rapporto di contrasto fra moduli e sfondo (1 = nessun contrasto). */
  contrastRatio: number;
  /** Lato minimo di stampa consigliato, in millimetri. */
  minPrintSizeMm: number;
}

export function validateDesign(design: QrDesign, matrix?: QrMatrix): ValidationResult {
  const issues: DesignIssue[] = [];

  const bg = design.background === 'transparent' ? '#FFFFFF' : design.background;
  const contrastRatio = contrast(design.foreground, bg);

  // ------------------------------------------------------------ contrasto --
  if (contrastRatio < 2) {
    issues.push({
      code: 'CONTRAST_TOO_LOW',
      severity: 'error',
      message: 'Il contrasto fra i moduli e lo sfondo è troppo basso: il QR Code non sarà leggibile.',
      hint: 'Usa un colore scuro sui moduli e uno chiaro sullo sfondo.',
    });
  } else if (contrastRatio < 4) {
    issues.push({
      code: 'CONTRAST_LOW',
      severity: 'warning',
      message: 'Il contrasto è basso: alcune fotocamere potrebbero non riconoscere il codice.',
      hint: 'Punta ad almeno 4:1 fra moduli e sfondo.',
    });
  }

  if (luminance(design.foreground) > luminance(bg)) {
    issues.push({
      code: 'INVERTED_COLORS',
      severity: 'warning',
      message: 'I moduli sono più chiari dello sfondo (codice invertito).',
      hint: 'Molti lettori non gestiscono i QR invertiti: scurisci i moduli.',
    });
  }

  // ----------------------------------------------------------- quiet zone --
  if (design.margin < 2) {
    issues.push({
      code: 'QUIET_ZONE_MISSING',
      severity: 'error',
      message: 'Manca il margine bianco attorno al codice (quiet zone).',
      hint: 'Imposta un margine di almeno 4 moduli.',
    });
  } else if (design.margin < 4) {
    issues.push({
      code: 'QUIET_ZONE_SMALL',
      severity: 'warning',
      message: 'Il margine attorno al codice è inferiore ai 4 moduli consigliati dallo standard.',
    });
  }

  // ----------------------------------------------------------------- logo --
  if (design.logo) {
    const coverage = design.logoSize * design.logoSize; // area coperta
    const budget = { low: 0.07, medium: 0.15, quartile: 0.25, high: 0.3 }[
      design.errorCorrection
    ];

    if (coverage > budget) {
      issues.push({
        code: 'LOGO_TOO_LARGE',
        severity: coverage > budget * 1.4 ? 'error' : 'warning',
        message: `Il logo copre il ${Math.round(coverage * 100)}% del codice: troppo per la correzione d'errore "${design.errorCorrection}".`,
        hint: 'Riduci il logo oppure alza la correzione d\'errore ad "alta".',
      });
    }

    if (design.errorCorrection === 'low' || design.errorCorrection === 'medium') {
      issues.push({
        code: 'LOGO_NEEDS_HIGH_EC',
        severity: 'info',
        message: 'Con un logo al centro conviene impostare la correzione d\'errore su "alta".',
      });
    }
  }

  // ------------------------------------------------------------- pattern --
  if (design.pattern === 'bars' && design.errorCorrection === 'low') {
    issues.push({
      code: 'PATTERN_RISKY',
      severity: 'warning',
      message: 'Il pattern a barre riduce il margine di lettura con correzione d\'errore bassa.',
    });
  }

  // ------------------------------------------------------- dimensione --
  // Regola pratica: ogni modulo deve misurare almeno 0,4 mm in stampa.
  const modules = matrix ? matrix.size + design.margin * 2 : 33;
  const minPrintSizeMm = Math.ceil(modules * 0.4);

  if (matrix && matrix.version >= 20) {
    issues.push({
      code: 'PAYLOAD_TOO_LONG',
      severity: 'warning',
      message: `Il contenuto è lungo: il codice ha ${matrix.size} moduli per lato e va stampato grande (almeno ${minPrintSizeMm} mm).`,
      hint: 'Con un QR dinamico il contenuto stampato resta breve a parità di destinazione.',
    });
  }

  return {
    ok: !issues.some((i) => i.severity === 'error'),
    issues,
    contrastRatio: Math.round(contrastRatio * 100) / 100,
    minPrintSizeMm,
  };
}

/* ------------------------------------------------------------------ colori -- */

function parseHex(hex: string): [number, number, number] {
  let value = hex.replace('#', '');
  if (value.length === 3) {
    value = value
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const int = Number.parseInt(value.slice(0, 6), 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

/** Luminanza relativa secondo WCAG 2.1. */
function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex);
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

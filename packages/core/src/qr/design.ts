import { z } from 'zod';

/**
 * Design di un QR Code. È lo stesso formato usato dal frontend fin dalla
 * FASE 1 (`apps/web/src/types/qr.ts`): il DB lo salva come JSONB senza
 * trasformazioni, così preview e file esportato restano allineati.
 */
export const patternStyles = [
  'square',
  'dots',
  'rounded',
  'classy',
  'bars',
  // Stili aggiunti dopo la FASE 1: `maze` e `floral` guardano i moduli
  // vicini, quindi il renderer riceve l'intera matrice (vedi render.ts).
  'stars',
  'pixel',
  'maze',
  'floral',
  'diamond',
] as const;
/**
 * Un occhio (il mirino agli angoli) è fatto di due pezzi: la cornice
 * esterna 7×7 e il pallino centrale 3×3. Ogni stile qui sotto è una coppia
 * cornice+pallino; i quattro nomi storici restano validi, così i design
 * già salvati nel database continuano a funzionare.
 */
export const eyeStyles = [
  'square',
  'rounded',
  'circle',
  'leaf',
  'square-dot',
  'rounded-dot',
  'rounded-lg',
  'rounded-lg-dot',
  'rounded-lg-square',
  'circle-square',
  'leaf-mirror',
  'leaf-dot',
  'drop',
  'star',
  'dotted',
] as const;

/** Forma della cornice esterna dell'occhio. */
export type EyeFrameShape =
  | 'square'
  | 'rounded'
  | 'rounded-lg'
  | 'circle'
  | 'leaf'
  | 'leaf-mirror'
  | 'drop'
  | 'star'
  | 'dotted';

/** Forma del pallino centrale dell'occhio. */
export type EyeBallShape = 'square' | 'rounded' | 'rounded-lg' | 'circle' | 'leaf' | 'star';

/** Scomposizione di ogni preset nelle sue due forme. */
export const EYE_PARTS: Record<
  (typeof eyeStyles)[number],
  { frame: EyeFrameShape; ball: EyeBallShape }
> = {
  square: { frame: 'square', ball: 'square' },
  rounded: { frame: 'rounded', ball: 'rounded' },
  circle: { frame: 'circle', ball: 'circle' },
  leaf: { frame: 'leaf', ball: 'leaf' },
  'square-dot': { frame: 'square', ball: 'circle' },
  'rounded-dot': { frame: 'rounded', ball: 'circle' },
  'rounded-lg': { frame: 'rounded-lg', ball: 'rounded-lg' },
  'rounded-lg-dot': { frame: 'rounded-lg', ball: 'circle' },
  'rounded-lg-square': { frame: 'rounded-lg', ball: 'square' },
  'circle-square': { frame: 'circle', ball: 'square' },
  'leaf-mirror': { frame: 'leaf-mirror', ball: 'leaf' },
  'leaf-dot': { frame: 'leaf', ball: 'circle' },
  drop: { frame: 'drop', ball: 'circle' },
  star: { frame: 'star', ball: 'star' },
  dotted: { frame: 'dotted', ball: 'circle' },
};
export const frameStyles = [
  'none',
  'scan',
  'bottom',
  'badge',
  'top',
  'bottom-arrow',
  'outline',
  'outline-bottom',
  'card',
  'ribbon',
  'circle',
  // Aggiunte per pareggiare il catalogo del riferimento (16 + "nessuna").
  'circle-solid',
  'circle-ring',
  'circle-dotted',
  'card-top',
  'blob',
] as const;

/** Font ammessi per il testo della cornice (come nel riferimento). */
export const frameFonts = [
  'Inter',
  'Arial',
  'Arial Black',
  'Courier New',
  'Georgia',
  'Impact',
  'Tahoma',
  'Times New Roman',
  'Verdana',
] as const;
export const errorCorrectionLevels = ['low', 'medium', 'quartile', 'high'] as const;

export type PatternStyle = (typeof patternStyles)[number];
export type EyeStyle = (typeof eyeStyles)[number];
export type FrameStyle = (typeof frameStyles)[number];
export type ErrorCorrectionLevel = (typeof errorCorrectionLevels)[number];

const hexColor = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, 'Colore esadecimale non valido');

export const qrDesignSchema = z.object({
  foreground: hexColor.default('#0C1B29'),
  background: z.union([hexColor, z.literal('transparent')]).default('#FFFFFF'),
  gradient: hexColor.nullable().default(null),
  gradientDirection: z.enum(['linear', 'radial']).default('linear'),
  pattern: z.enum(patternStyles).default('square'),
  eyeStyle: z.enum(eyeStyles).default('square'),
  eyeColor: hexColor.nullable().default(null),
  /** URL o data-URI del logo centrale. */
  logo: z.string().nullable().default(null),
  /** Percentuale della larghezza occupata dal logo (0.1 – 0.3). */
  logoSize: z.number().min(0.05).max(0.35).default(0.22),
  /* `.catch` invece del solo `.default`: se uno stile viene ritirato dal
     catalogo, i codici già salvati con quel valore non devono far fallire
     l'intera lettura del design — degradano a "nessuna cornice" e restano
     apribili, esportabili e modificabili. */
  frame: z.enum(frameStyles).default('none').catch('none'),
  /**
   * Il campo nell'interfaccia si ferma a 15 caratteri (oltre, l'etichetta
   * diventa illeggibile alle dimensioni di stampa), ma qui il limite resta
   * più largo: design già salvati con testi più lunghi devono continuare a
   * caricarsi invece di far fallire il parse.
   */
  frameText: z.string().max(40).default('SCANSIONA QUI'),
  frameColor: hexColor.default('#0C1B29'),
  /** Secondo colore della cornice: null = tinta unita, come per i moduli. */
  frameGradient: hexColor.nullable().default(null),
  /**
   * Colore dell'etichetta, per le cornici che la disegnano come elemento a
   * sé (pill, nastro, fumetto, banda su bordo, anello). null = usa
   * `frameColor`, così i disegni salvati prima restano identici.
   */
  frameSecondary: hexColor.nullable().default(null),
  frameFont: z.enum(frameFonts).default('Inter'),
  /** Colore della scritta della cornice; null = automatico (bianco o scuro secondo il fondo). */
  frameTextColor: hexColor.nullable().default(null),
  /** Grandezza della scritta, 1 = normale. Resta comunque dentro la banda: un testo lungo non cresce oltre. */
  frameTextSize: z.number().min(0.7).max(1.3).default(1),
  /** Moduli di margine attorno al codice (quiet zone). Minimo consigliato: 4. */
  margin: z.number().int().min(0).max(10).default(4),
  errorCorrection: z.enum(errorCorrectionLevels).default('medium'),
});

export type QrDesign = z.infer<typeof qrDesignSchema>;

export const DEFAULT_DESIGN: QrDesign = qrDesignSchema.parse({});

/** Normalizza un design proveniente dal DB o dal client, colmando i campi mancanti. */
export function parseDesign(input: unknown): QrDesign {
  const design = qrDesignSchema.parse(input ?? {});

  /* Un logo al centro cancella i moduli che copre: se la correzione d'errore
     non e' alta, quei dati non si recuperano e il codice smette di leggersi.
     Misurato: stesso codice e stesso logo al 22%, con "medium" il lettore non
     decodifica nulla, con "high" torna l'indirizzo corretto. Il livello non e'
     esposto nel pannello di personalizzazione, quindi qui non si sovrascrive
     una scelta dell'utente: si evita solo di produrre un file che sembra a
     posto e non funziona. */
  if (design.logo && design.errorCorrection !== 'high') {
    return { ...design, errorCorrection: 'high' };
  }
  return design;
}

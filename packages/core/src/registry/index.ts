import { AppError, ErrorCode } from '../errors.js';
import type { AnyQrTypePlugin, ResolveContext } from './types.js';
import {
  appStorePlugin,
  bitcoinPlugin,
  emailPlugin,
  eventPlugin,
  locationPlugin,
  phonePlugin,
  smsPlugin,
  socialUrlPlugins,
  textPlugin,
  urlPlugin,
  vcardPlugin,
  whatsappPlugin,
  wifiPlugin,
} from './plugins-basic.js';
import {
  audioPlugin,
  businessPlugin,
  couponPlugin,
  denqrPagePlugin,
  denqrFormPlugin,
  filePlugin,
  ideaLabPlugin,
  quizPlugin,
  lostPlugin,
  votePlugin,
  gs1Plugin,
  imagePlugin,
  linkInBioPlugin,
  menuPlugin,
  multiLinkPlugin,
  pdfPlugin,
  videoPlugin,
} from './plugins-hosted.js';

export * from './types.js';
export * from './helpers.js';
export { MENU_LAYOUTS, MENU_FONTS, MENU_SHAPES, MENU_STYLES, MENU_TAGS, embedVideo, type MenuLayout, type MenuStyle } from './plugins-hosted.js';

/** Tutti i tipi supportati dalla piattaforma. */
export const QR_TYPES: AnyQrTypePlugin[] = [
  urlPlugin,
  textPlugin,
  emailPlugin,
  smsPlugin,
  phonePlugin,
  whatsappPlugin,
  wifiPlugin,
  locationPlugin,
  eventPlugin,
  vcardPlugin,
  bitcoinPlugin,
  appStorePlugin,
  ...socialUrlPlugins,
  linkInBioPlugin,
  multiLinkPlugin,
  filePlugin,
  pdfPlugin,
  imagePlugin,
  audioPlugin,
  videoPlugin,
  menuPlugin,
  denqrPagePlugin,
  denqrFormPlugin,
  ideaLabPlugin,
  quizPlugin,
  lostPlugin,
  votePlugin,
  businessPlugin,
  couponPlugin,
  gs1Plugin,
];

const BY_ID = new Map(QR_TYPES.map((t) => [t.id, t]));
const BY_SLUG = new Map(QR_TYPES.map((t) => [t.slug, t]));

export function getPlugin(id: string): AnyQrTypePlugin {
  const plugin = BY_ID.get(id) ?? BY_SLUG.get(id);
  if (!plugin) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, `Tipo di QR Code sconosciuto: "${id}"`);
  }
  return plugin;
}

export function findPlugin(id: string): AnyQrTypePlugin | undefined {
  return BY_ID.get(id) ?? BY_SLUG.get(id);
}

/** Valida il payload contro lo schema del tipo e restituisce i dati normalizzati. */
export function parsePayload(typeId: string, payload: unknown): Record<string, unknown> {
  const plugin = getPlugin(typeId);
  const result = plugin.schema.safeParse(payload);
  if (!result.success) {
    throw new AppError(
      ErrorCode.QR_PAYLOAD_INVALID,
      'I dati del QR Code non sono validi',
      { details: result.error.flatten() },
    );
  }
  return result.data as Record<string, unknown>;
}

/**
 * Contenuto codificato nel QR.
 *
 * - statico: il payload stesso (URL, vCard, WIFI:…)
 * - dinamico: sempre l'URL corto, così la destinazione resta modificabile
 */
export function encodeQrContent(input: {
  typeId: string;
  mode: 'static' | 'dynamic';
  payload: unknown;
  shortCode?: string | null;
  redirectBaseUrl?: string;
}): string {
  if (input.mode === 'dynamic') {
    if (!input.shortCode) {
      throw new AppError(ErrorCode.INTERNAL, 'Un QR dinamico richiede uno short code');
    }
    const base = (input.redirectBaseUrl ?? '').replace(/\/$/, '');
    return `${base}/${input.shortCode}`;
  }

  const plugin = getPlugin(input.typeId);
  if (!plugin.encodeStatic) {
    throw new AppError(
      ErrorCode.VALIDATION_FAILED,
      `Il tipo "${plugin.name}" esiste solo in versione dinamica`,
    );
  }
  return plugin.encodeStatic(parsePayload(input.typeId, input.payload));
}

/**
 * Destinazione finale di un QR dinamico.
 * `null` significa: servi la pagina pubblica ospitata dalla piattaforma.
 */
export function resolveDestination(
  typeId: string,
  payload: unknown,
  ctx: ResolveContext,
): string | null {
  const plugin = getPlugin(typeId);
  if (!plugin.resolveDestination) return null;
  return plugin.resolveDestination(parsePayload(typeId, payload), ctx);
}

export function assertModeSupported(typeId: string, mode: 'static' | 'dynamic'): void {
  const plugin = getPlugin(typeId);
  const supported = mode === 'static' ? plugin.supportsStatic : plugin.supportsDynamic;
  if (!supported) {
    throw new AppError(
      ErrorCode.VALIDATION_FAILED,
      mode === 'static'
        ? `"${plugin.name}" è disponibile solo come QR dinamico`
        : `"${plugin.name}" è disponibile solo come QR statico`,
    );
  }
}

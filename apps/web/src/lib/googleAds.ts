import { leggiConsenso } from './consenso';

/**
 * Google Ads: misura delle conversioni (registrazione e acquisto di un piano).
 *
 * Tutto spento finché su Railway (servizio web) non ci sono le variabili:
 *   NEXT_PUBLIC_GOOGLE_ADS_ID                 es. AW-123456789
 *   NEXT_PUBLIC_GOOGLE_ADS_LABEL_REGISTRAZIONE etichetta della conversione "registrazione"
 *   NEXT_PUBLIC_GOOGLE_ADS_LABEL_ACQUISTO      etichetta della conversione "acquisto"
 * (sono `NEXT_PUBLIC_`: entrano nel build, quindi dopo averle messe serve un nuovo deploy).
 *
 * Lo script di Google si carica solo dopo il consenso "Marketing" del banner
 * cookie. Prima dello script si dichiara il Consent Mode v2 tutto negato e
 * poi si concede: Google lo richiede per misurare il traffico europeo.
 */
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? '';
const ETICHETTE = {
  registrazione: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_REGISTRAZIONE ?? '',
  acquisto: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_ACQUISTO ?? '',
} as const;

export type Conversione = keyof typeof ETICHETTE;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function googleAdsConfigurato(): boolean {
  return /^AW-\d+$/.test(ADS_ID);
}

function puoMisurare(): boolean {
  return typeof window !== 'undefined' && googleAdsConfigurato() && Boolean(leggiConsenso()?.marketing);
}

/** Coda di gtag: funziona anche prima che lo script sia scaricato. */
function gtag(..._args: unknown[]): void {
  window.dataLayer = window.dataLayer ?? [];
  // gtag vuole proprio l'oggetto `arguments`, non un array.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

let caricato = false;

/** Carica il tag di Google Ads se configurato e se c'è il consenso marketing. */
export function caricaGoogleAds(): void {
  if (caricato || !puoMisurare()) return;
  caricato = true;
  window.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
  gtag('js', new Date());
  gtag('config', ADS_ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ADS_ID)}`;
  document.head.appendChild(script);
}

/**
 * Se il consenso marketing viene tolto dopo il caricamento: niente più
 * cookie pubblicitari da questa pagina in poi (lo script resta in memoria
 * fino al prossimo caricamento, ma non scrive né invia dati di annunci).
 */
export function revocaGoogleAds(): void {
  if (!caricato) return;
  gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
}

type DatiConversione = { valore?: number; valuta?: string; id?: string };

const CHIAVE_IN_ATTESA = 'denqr-conversioni-in-attesa';

/**
 * Segnala una conversione. Senza configurazione o con il marketing rifiutato
 * non fa nulla. Se chi visita non ha ancora risposto al banner, la
 * conversione resta in attesa (in questa scheda) e parte solo se poi accetta.
 */
export function segnalaConversione(tipo: Conversione, dati: DatiConversione = {}): void {
  if (typeof window === 'undefined' || !googleAdsConfigurato() || !ETICHETTE[tipo]) return;
  if (leggiConsenso() === null) {
    try {
      const coda = JSON.parse(sessionStorage.getItem(CHIAVE_IN_ATTESA) ?? '[]') as [Conversione, DatiConversione][];
      sessionStorage.setItem(CHIAVE_IN_ATTESA, JSON.stringify([...coda, [tipo, dati]]));
    } catch {
      /* storage bloccato: la conversione si perde */
    }
    return;
  }
  if (!puoMisurare()) return;
  caricaGoogleAds();
  gtag('event', 'conversion', {
    send_to: `${ADS_ID}/${ETICHETTE[tipo]}`,
    ...(dati.valore !== undefined ? { value: dati.valore, currency: (dati.valuta ?? 'EUR').toUpperCase() } : {}),
    ...(dati.id ? { transaction_id: dati.id } : {}),
  });
}

/** Dopo la scelta sul banner: invia le conversioni in attesa o le scarta. */
export function svuotaConversioniInAttesa(): void {
  try {
    const coda = JSON.parse(sessionStorage.getItem(CHIAVE_IN_ATTESA) ?? '[]') as [Conversione, DatiConversione][];
    sessionStorage.removeItem(CHIAVE_IN_ATTESA);
    if (leggiConsenso()?.marketing) for (const [tipo, dati] of coda) segnalaConversione(tipo, dati);
  } catch {
    /* niente in attesa */
  }
}

/* -------------------------------------------- acquisto: dal checkout alla fatturazione -- */

const CHIAVE_ACQUISTO = 'denqr-acquisto';

/**
 * Il pagamento si conclude su /dashboard/fatturazione (anche dopo un redirect
 * di Stripe per il 3D Secure): l'importo si mette da parte qui e la
 * conversione parte là, una volta sola.
 */
export function ricordaAcquisto(dati: { valore: number; valuta: string; id: string }): void {
  try {
    sessionStorage.setItem(CHIAVE_ACQUISTO, JSON.stringify(dati));
  } catch {
    /* storage bloccato: la conversione si perde, il pagamento no */
  }
}

export function segnalaAcquistoRicordato(): void {
  try {
    const raw = sessionStorage.getItem(CHIAVE_ACQUISTO);
    if (!raw) return;
    sessionStorage.removeItem(CHIAVE_ACQUISTO);
    segnalaConversione('acquisto', JSON.parse(raw) as DatiConversione);
  } catch {
    /* niente da segnalare */
  }
}

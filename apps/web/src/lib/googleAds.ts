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
 * Lo script di Google si carica solo dopo il consenso del banner cookie
 * ("Marketing" per Ads, "Statistiche" per Analytics: vedi `aggiornaGoogle`).
 * Prima dello script si dichiara il Consent Mode v2 tutto negato e poi si
 * concede: Google lo richiede per misurare il traffico europeo.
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

const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';

export function googleAnalyticsConfigurato(): boolean {
  return /^G-[A-Z0-9]+$/.test(GA_ID);
}

let scriptCaricato = false;
const configurati = new Set<string>();

/**
 * Allinea Google al consenso di chi visita. Si richiama al caricamento e a
 * ogni nuova scelta sul banner:
 *  - "Statistiche" → Google Analytics (`NEXT_PUBLIC_GA_ID`, es. G-XXXXXXXXXX);
 *  - "Marketing"   → Google Ads (conversioni).
 * Lo script si scarica una sola volta, solo se almeno una delle due categorie
 * è accesa e il suo ID è configurato. Il Consent Mode parte tutto negato e si
 * concede solo ciò che è stato accettato; togliere il consenso lo rinnega.
 */
export function aggiornaGoogle(): void {
  if (typeof window === 'undefined') return;
  const consenso = leggiConsenso();
  const ads = googleAdsConfigurato() && Boolean(consenso?.marketing);
  const analytics = googleAnalyticsConfigurato() && Boolean(consenso?.statistiche);

  if (!scriptCaricato) {
    if (!ads && !analytics) return;
    scriptCaricato = true;
    window.gtag = gtag;
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
    gtag('js', new Date());
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ads ? ADS_ID : GA_ID)}`;
    document.head.appendChild(script);
  }

  const c = (acceso: boolean) => (acceso ? 'granted' : 'denied');
  gtag('consent', 'update', {
    ad_storage: c(ads),
    ad_user_data: c(ads),
    ad_personalization: c(ads),
    analytics_storage: c(analytics),
  });
  if (ads && !configurati.has(ADS_ID)) {
    configurati.add(ADS_ID);
    gtag('config', ADS_ID);
  }
  if (analytics && !configurati.has(GA_ID)) {
    configurati.add(GA_ID);
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  }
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
  aggiornaGoogle();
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

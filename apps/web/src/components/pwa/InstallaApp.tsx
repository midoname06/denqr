'use client';

import { useEffect, useState } from 'react';
import { Share, SquarePlus, X } from 'lucide-react';
import { EVENTO_CONSENSO, leggiConsenso } from '@/lib/consenso';
import { useT } from '@/i18n/Traduzioni';

/** L'evento non standard di Chrome/Edge su Android per installare l'app. */
interface EventoInstallazione extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const CHIAVE_VISITE = 'denqr:app:visite';
const CHIAVE_CHIUSO = 'denqr:app:chiuso';
/** Chiuso con la X: torna a proporsi dopo un mese, non a ogni visita. */
const PAUSA_MS = 30 * 24 * 60 * 60 * 1000;

/* Storage del browser: può mancare (navigazione privata), mai un errore. */
const leggi = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const scrivi = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* niente: al massimo il suggerimento ricompare */
  }
};

const giaInstallata = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** iPhone e iPad in Safari: lì si installa solo da Condividi, non c'è un pulsante. */
const suIos = () => {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
};

/**
 * Suggerimento "Installa DenQr": una scheda verde scuro sopra la barra in
 * basso, solo su telefono. Compare dalla seconda visita, mai insieme al
 * banner dei cookie e mai se l'app è già installata.
 *
 *  - Android (Chrome, Edge, Samsung): il pulsante apre l'installazione vera.
 *  - iPhone (Safari): spiega i due tocchi, Condividi → Aggiungi alla schermata Home.
 *  - Altri browser senza installazione: non compare.
 */
export function InstallaApp() {
  const tr = useT();
  const [evento, setEvento] = useState<EventoInstallazione | null>(null);
  const [ios, setIos] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [visibile, setVisibile] = useState(false);

  useEffect(() => {
    if (giaInstallata()) return;
    if (!window.matchMedia('(max-width: 1023px) and (pointer: coarse)').matches) return;

    const chiuso = Number(leggi(CHIAVE_CHIUSO) ?? 0);
    if (chiuso && Date.now() - chiuso < PAUSA_MS) return;

    /* Una visita = una sessione del browser, non ogni cambio di pagina. */
    let visite = Number(leggi(CHIAVE_VISITE) ?? 0);
    try {
      if (!sessionStorage.getItem(CHIAVE_VISITE)) {
        sessionStorage.setItem(CHIAVE_VISITE, '1');
        visite += 1;
        scrivi(CHIAVE_VISITE, String(visite));
      }
    } catch {
      /* senza sessionStorage contiamo comunque la visita una volta */
    }
    if (visite < 2) return;

    setIos(suIos());
    setPronto(true);

    const prendi = (e: Event) => {
      e.preventDefault(); // niente mini-banner di Chrome: lo proponiamo noi, al momento giusto
      setEvento(e as EventoInstallazione);
    };
    const installata = () => {
      setVisibile(false);
      scrivi(CHIAVE_CHIUSO, String(Date.now()));
    };
    window.addEventListener('beforeinstallprompt', prendi);
    window.addEventListener('appinstalled', installata);
    return () => {
      window.removeEventListener('beforeinstallprompt', prendi);
      window.removeEventListener('appinstalled', installata);
    };
  }, []);

  /* Mai sopra il banner dei cookie: aspetta che la scelta sia fatta. */
  useEffect(() => {
    if (!pronto || (!evento && !ios)) return;
    const prova = () => {
      if (leggiConsenso()) setTimeout(() => setVisibile(true), 1200);
    };
    prova();
    window.addEventListener(EVENTO_CONSENSO, prova);
    return () => window.removeEventListener(EVENTO_CONSENSO, prova);
  }, [pronto, evento, ios]);

  if (!visibile) return null;

  const chiudi = () => {
    setVisibile(false);
    scrivi(CHIAVE_CHIUSO, String(Date.now()));
  };

  async function installa() {
    if (!evento) return;
    await evento.prompt();
    const { outcome } = await evento.userChoice;
    setEvento(null);
    if (outcome === 'accepted') setVisibile(false);
    else chiudi();
  }

  return (
    <aside
      aria-labelledby="installa-titolo"
      className="fixed inset-x-3 bottom-[calc(var(--spacing-barra-app)+env(safe-area-inset-bottom)+12px)] z-[86] mx-auto max-w-[440px] animate-fade-up rounded-[22px] bg-ink-deep p-4 text-white shadow-[0_20px_44px_-18px_rgba(14,15,12,0.6)] lg:hidden"
    >
      <div className="flex items-start gap-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element -- icona statica dell'app */}
        <img src="/icons/icon-192.png" alt="" width={48} height={48} className="size-12 shrink-0 rounded-[13px]" />
        <div className="min-w-0 flex-1">
          <p id="installa-titolo" className="text-body-lg font-bold">{tr("Installa DenQr sul telefono")}</p>
          {ios ? (
            <p className="mt-1 text-body text-white/80">
              {tr("Tocca")}{' '}
              <Share size={15} strokeWidth={2.2} aria-label={tr("Condividi")} className="inline -translate-y-px text-yellow-500" />{' '}
              {tr("in basso, poi")}{' '}<span className="font-semibold text-white">{tr("Aggiungi alla schermata Home")}</span>{' '}
              <SquarePlus size={15} strokeWidth={2.2} aria-hidden className="inline -translate-y-px text-yellow-500" />
            </p>
          ) : (
            <p className="mt-1 text-body text-white/80">{tr("Si apre come un’app, a schermo intero, dalla schermata Home.")}</p>
          )}
        </div>
        <button
          type="button"
          onClick={chiudi}
          aria-label={tr("Non ora")}
          className="-mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-pill text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      {!ios && (
        <button
          type="button"
          onClick={() => void installa()}
          className="mt-4 flex h-11 w-full items-center justify-center rounded-pill bg-yellow-500 text-body-lg font-bold text-ink transition-colors hover:bg-yellow-200 active:scale-[0.99]"
        >
          {tr("Installa l’app")}
        </button>
      )}
    </aside>
  );
}

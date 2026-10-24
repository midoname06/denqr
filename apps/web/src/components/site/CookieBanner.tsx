'use client';

import { cn } from '@/utils/cn';
import { useEffect, useState } from 'react';
import Link from '@/components/i18n/Link';
import { Cookie, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { CHIAVE_CONSENSO, EVENTO_APRI_CONSENSO, VERSIONE_CONSENSO, apriPreferenzeCookie, leggiConsenso, salvaConsenso } from '@/lib/consenso';
import { usePathname } from 'next/navigation';
import { useT, useTraduzioniPresenti } from '@/i18n/Traduzioni';

/**
 * Piccolo script che mostra il banner nel primo disegno della pagina, prima
 * che React si carichi: l'`<aside>` parte nascosto (`hidden`) e qui si scopre
 * se manca una scelta valida. Così il banner non aspetta il JavaScript per
 * comparire (prima era l'ultimo elemento a disegnarsi e peggiorava il
 * "Largest Contentful Paint"). Il resto lo fa il componente, come prima.
 */
const SCRIPT_MOSTRA = `(function(){try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(CHIAVE_CONSENSO)})||'null');if(c&&c.versione===${VERSIONE_CONSENSO})return}catch(e){}var b=document.getElementById('cookie-banner');if(b)b.hidden=false})()`;

/**
 * Banner cookie: compare in basso a sinistra alla prima visita e resta
 * finché non si sceglie. Tre categorie: i tecnici sempre attivi, statistiche
 * e marketing (Google Ads) spenti finché non li si accende: nessuna scelta
 * implicita.
 */
export function CookieBanner() {
  const tr = useT();
  const traduzioni = useTraduzioniPresenti();
  const percorso = usePathname() ?? '/';
  const [aperto, setAperto] = useState(false);
  const [dettagli, setDettagli] = useState(false);
  const [statistiche, setStatistiche] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const salvato = leggiConsenso();
    if (!salvato) setAperto(true);
    else {
      setStatistiche(salvato.statistiche);
      setMarketing(salvato.marketing);
    }
    const apri = () => {
      setStatistiche(leggiConsenso()?.statistiche ?? false);
      setMarketing(leggiConsenso()?.marketing ?? false);
      setDettagli(true);
      setAperto(true);
    };
    window.addEventListener(EVENTO_APRI_CONSENSO, apri);
    return () => window.removeEventListener(EVENTO_APRI_CONSENSO, apri);
  }, []);

  /* Le pagine pubbliche hanno il loro banner, tradotto, nel layout delle
     lingue: quello del layout radice resta per l'admin. */
  const pubblica = !/^\/(dashboard|admin|oauth|p\/|f\/)/.test(percorso);
  /* La dashboard ha il suo, nella lingua dell'account (LinguaAccount). */
  const dashboard = percorso.startsWith('/dashboard');
  /* Dashboard e admin hanno il menu fisso a sinistra (z-90): lì il banner va
     in basso a destra, altrimenti finisce sotto il menu. */
  const areaRiservata = /^\/(dashboard|admin)/.test(percorso);
  if ((pubblica || dashboard) && !traduzioni) return null;

  const chiudi = (scelte: { statistiche: boolean; marketing: boolean }) => {
    salvaConsenso(scelte);
    setAperto(false);
    setDettagli(false);
  };

  return (
    <>
      <aside
        id="cookie-banner"
        hidden={!aperto}
        role="dialog"
        aria-labelledby="cookie-titolo"
        aria-describedby="cookie-testo"
        className={cn(
          'fixed inset-x-4 bottom-[calc(var(--spacing-barra-app)+env(safe-area-inset-bottom)+12px)] z-[88] mx-auto max-h-[calc(100dvh-var(--spacing-barra-app)-6rem)] lg:bottom-4 lg:max-h-[calc(100vh-2rem)] max-w-[440px] overflow-y-auto rounded-card border border-line bg-white p-4 shadow-[0_24px_60px_-20px_rgba(12,27,41,0.45)] sm:inset-x-auto sm:left-5 sm:mx-0',
          areaRiservata && 'lg:right-5 lg:left-auto',
        )}
      >
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-yellow-100 text-yellow-600">
            <Cookie size={18} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="cookie-titolo" className="text-body font-extrabold text-ink">
              {tr("Cookie su DenQr")}
            </h2>
            <p id="cookie-testo" className="mt-0.5 text-label leading-snug text-ink-muted">
              {tr("Usiamo cookie tecnici. Statistiche e pubblicità restano spente finché non le attivi tu.")}{' '}
              <Link href="/privacy#cookie" className="font-semibold text-indigo-500 underline-offset-2 hover:underline">
                {tr("Come li usiamo")}
              </Link>
            </p>
          </div>
          {dettagli && (
            <button type="button" onClick={() => setDettagli(false)} aria-label={tr("Chiudi i dettagli")} className="rounded p-1 text-ink-subtle hover:text-ink">
              <X size={16} />
            </button>
          )}
        </div>

        {dettagli && (
          <div className="mt-4 space-y-3 rounded-input border border-line bg-canvas p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-body font-bold text-ink">{tr("Necessari")}</p>
                <p className="text-label text-ink-muted">{tr("Sessione, accesso con Google, sicurezza. Senza, il sito non funziona.")}</p>
              </div>
              <span className="shrink-0 rounded-pill bg-green-50 px-2 py-0.5 text-label font-bold text-green-700">{tr("Sempre attivi")}</span>
            </div>
            <div className="flex items-start justify-between gap-3 border-t border-line pt-3">
              <div>
                <p className="text-body font-bold text-ink">{tr("Statistiche")}</p>
                <p className="text-label text-ink-muted">{tr("Google Analytics: per capire quali pagine vengono visitate, in forma aggregata e senza profilarti.")}</p>
              </div>
              <Toggle tone="indigo" checked={statistiche} onChange={setStatistiche} />
            </div>
            <div className="flex items-start justify-between gap-3 border-t border-line pt-3">
              <div>
                <p className="text-body font-bold text-ink">{tr("Marketing")}</p>
                <p className="text-label text-ink-muted">{tr("Google Ads: per sapere quali annunci portano nuovi iscritti e mostrarti i nostri annunci su Google.")}</p>
              </div>
              <Toggle tone="indigo" checked={marketing} onChange={setMarketing} />
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="primary" size="sm" rounded="input" onClick={() => chiudi(dettagli ? { statistiche, marketing } : { statistiche: true, marketing: true })}>
            {dettagli ? tr("Salva le preferenze") : tr("Accetta tutti")}
          </Button>
          <Button variant="outline" size="sm" rounded="input" uppercase={false} onClick={() => chiudi({ statistiche: false, marketing: false })}>
            {tr("Solo necessari")}
          </Button>
          {!dettagli && (
            <button type="button" onClick={() => setDettagli(true)} className="ml-auto text-label font-semibold text-ink-muted underline-offset-2 hover:text-ink hover:underline">
              {tr("Personalizza")}
            </button>
          )}
        </div>
      </aside>
    <script dangerouslySetInnerHTML={{ __html: SCRIPT_MOSTRA }} />
    </>
  );
}

/** Link "Preferenze cookie" da usare dentro pagine server (es. la privacy). */
export function PreferenzeCookieLink({ children = 'Preferenze cookie' }: { children?: React.ReactNode }) {
  return (
    <button type="button" onClick={apriPreferenzeCookie} className="font-semibold text-indigo-500 underline">
      {children}
    </button>
  );
}

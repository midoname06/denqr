'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from '@/components/i18n/Link';
import { ArrowRight, BarChart3, Download, FolderOpen, RefreshCw } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { conRitorno } from '@/lib/ritorno';
import { Modal } from '@/components/ui/Modal';
import { ButtonLink } from '@/components/ui/Button';
import { useT } from '@/i18n/Traduzioni';

/** Cosa dà la dashboard che il download da soli non dà. */
const VANTAGGI = [
  { icon: FolderOpen, testo: 'Tutti i tuoi QR Code in un posto solo, organizzati in cartelle' },
  { icon: Download, testo: 'Scarica in PNG e SVG, quante volte vuoi' },
  { icon: RefreshCw, testo: 'Riscaricali quando vuoi, anche in PDF con i piani a pagamento' },
  { icon: BarChart3, testo: 'Con i QR dinamici, le scansioni giorno per giorno' },
] as const;

/**
 * Invito alla registrazione quando un ospite preme "Salva nella dashboard".
 *
 * Il QR che ha appena creato resta nel generatore (bozza di scheda); questo
 * pop-up non lo blocca. Spiega solo che "salvare" vuol dire avere un posto
 * dove ritrovarlo, e quel posto è l'account. Stessa impaginazione degli altri
 * inviti (testo a sinistra, foto a destra): è la stessa famiglia di messaggi.
 */
export function SalvaDashboardUpsell({
  open,
  onClose,
  motivo = 'salva',
}: {
  open: boolean;
  onClose: () => void;
  /** `scarica`: l'ospite ha premuto "Scarica" su un QR che senza account non si scarica.
      `scaricato`: l'ospite ha appena scaricato uno statico; si propone il dinamico. */
  motivo?: 'salva' | 'scarica' | 'scaricato';
}) {
  const tr = useT();
  const pathname = usePathname();
  // Dopo la registrazione si torna qui, col QR ancora nel generatore.
  const [ritorno, setRitorno] = useState<string | null>(null);
  useEffect(() => {
    setRitorno(`${pathname}${window.location.search}`);
  }, [pathname, open]);
  const scarica = motivo === 'scarica';
  const scaricato = motivo === 'scaricato';

  return (
    <Modal open={open} onClose={onClose} title={scaricato ? tr("QR Code scaricato") : scarica ? tr("Scarica il tuo QR Code") : tr("Salva nella dashboard")} size="lg" bare>
      <div className="grid grid-cols-1 sm:grid-cols-[1.05fr_0.95fr]">
        <div className="order-2 flex flex-col justify-center p-7 sm:order-1 sm:p-9">
          <p className="text-label font-semibold text-indigo-500">
            {tr("Account gratuito")}
          </p>

          <h2 className="mt-3 text-display-card text-ink">
            {scaricato
              ? tr("Fatto! Vuoi poterlo cambiare dopo la stampa?")
              : scarica
                ? tr("Registrati gratis per scaricare il tuo QR Code")
                : tr("Crea un account per ritrovare i tuoi QR Code")}
          </h2>

          <p className="mt-3 text-body leading-relaxed text-ink-muted">
            {scaricato
              ? tr("Il QR che hai scaricato è statico: funziona per sempre, ma non si può modificare. Con un account gratuito crei QR dinamici: cambi la destinazione quando vuoi e vedi quante volte vengono scansionati.")
              : scarica
              ? tr("Il codice è pronto e resta qui ad aspettarti: crea un account gratuito, ci vuole un minuto, e lo scarichi subito in PNG o SVG.")
              : tr("Per ritrovare domani nella tua dashboard il codice che hai appena creato, insieme a tutti gli altri, serve un account: è gratis e ci vuole un minuto.")}
          </p>

          <ul className="mt-6 space-y-3">
            {VANTAGGI.map(({ icon: Icona, testo }) => (
              <li key={testo} className="flex items-start gap-3">
                <span className="mt-px flex size-[22px] shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-500">
                  <Icona size={13} strokeWidth={2.6} aria-hidden />
                </span>
                <span className="text-body leading-snug text-ink">{tr(testo)}</span>
              </li>
            ))}
          </ul>

          <ButtonLink
            to={conRitorno('/registrati', ritorno)}
            variant="primary"
            size="lg"
            fullWidth
            className="mt-7"
            iconRight={<ArrowRight size={16} strokeWidth={2.5} aria-hidden />}
          >
            {tr("Registrati gratis")}
          </ButtonLink>

          <p className="mt-3 text-center text-label text-ink-muted">
            {tr("Nessuna carta di credito richiesta ·")}{' '}
            <Link href={conRitorno('/login', ritorno)} className="font-semibold text-indigo-500 hover:underline">
              {tr("Ho già un account")}
            </Link>
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-4 text-label font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
          >
            {tr("Non ora")}
          </button>
        </div>

        <div className="relative order-1 h-40 bg-[#adb0ad] sm:order-2 sm:h-auto">
          <Image
            src="/popup/salva-dashboard-foto.webp"
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 640px) 100vw, 380px"
            className="object-cover object-[center_16%] sm:object-center"
          />
        </div>
      </div>
    </Modal>
  );
}

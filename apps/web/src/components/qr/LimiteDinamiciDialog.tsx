'use client';

import Image from 'next/image';
import { ArrowRight, BarChart3, Infinity as InfinityIcon, ShieldCheck } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ButtonLink } from '@/components/ui/Button';
import { useT } from '@/i18n/Traduzioni';

/** Cosa si sblocca passando a un piano a pagamento. */
const VANTAGGI = [
  { icon: InfinityIcon, testo: 'Da 20 QR dinamici in su, senza limite di scansioni' },
  { icon: BarChart3, testo: 'Statistiche complete: luogo, dispositivo, orari' },
  { icon: ShieldCheck, testo: 'Dal piano Pro: password e scadenza sul codice' },
] as const;

/**
 * Avviso per chi ha esaurito i QR dinamici del proprio piano.
 *
 * Stessa impaginazione dell'invito alla registrazione (testo a sinistra,
 * foto a destra): è la stessa famiglia di messaggi, e l'utente la riconosce.
 * Si apre nel momento in cui sceglie "Dinamico", non dopo aver compilato
 * tutto e premuto Genera: sapere subito che il piano è pieno evita di
 * buttare via il lavoro fatto nel form.
 */
export function LimiteDinamiciDialog({
  open,
  onClose,
  piano,
  limite,
}: {
  open: boolean;
  onClose: () => void;
  /** Nome del piano corrente, es. "Free". */
  piano: string;
  /** Numero massimo di QR dinamici del piano. */
  limite: number;
}) {
  const tr = useT();
  return (
    <Modal open={open} onClose={onClose} title={tr("QR dinamici esauriti")} size="lg" bare>
      <div className="grid grid-cols-1 sm:grid-cols-[1.05fr_0.95fr]">
        <div className="order-2 flex flex-col justify-center p-7 sm:order-1 sm:p-9">
          <p className="text-label font-semibold text-indigo-500">
            {tr("Piano")}{' '}{tr(piano)}
          </p>

          <h2 className="mt-3 text-display-card text-ink">
            {tr("Hai usato tutti i")}{' '}{tr(limite)}{' '}{tr("QR dinamici gratuiti")}
          </h2>

          <p className="mt-3 text-body leading-relaxed text-ink-muted">
            {tr("I codici che hai già creato continuano a funzionare. Per crearne altri puoi passare a un piano superiore, oppure liberare un posto eliminando un QR dinamico dalla dashboard.")}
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
            to="/prezzi"
            variant="primary"
            size="lg"
            fullWidth
            className="mt-7"
            iconRight={<ArrowRight size={16} strokeWidth={2.5} aria-hidden />}
          >
            {tr("Vedi i piani")}
          </ButtonLink>

          <p className="mt-3 text-center text-label text-ink-muted">
            {tr("Si parte da pochi euro al mese · disdici quando vuoi")}
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-4 text-label font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
          >
            {tr("Continua con un QR statico")}
          </button>
        </div>

        <div className="relative order-1 h-40 bg-[#adb0ad] sm:order-2 sm:h-auto">
          <Image
            src="/popup/qr-dinamico-foto.webp"
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 640px) 100vw, 380px"
            className="object-cover object-[center_18%] sm:object-center"
          />
        </div>
      </div>
    </Modal>
  );
}

'use client';

import Image from 'next/image';
import { ArrowRight, BarChart3, Infinity as InfinityIcon, ShieldCheck } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ButtonLink } from '@/components/ui/Button';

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
  return (
    <Modal open={open} onClose={onClose} title="QR dinamici esauriti" size="lg" bare>
      <div className="grid sm:grid-cols-[1.05fr_0.95fr]">
        <div className="order-2 flex flex-col justify-center p-7 sm:order-1 sm:p-9">
          <p className="text-[12px] font-bold tracking-[0.14em] text-indigo-500 uppercase">
            Piano {piano}
          </p>

          <h2 className="mt-3 text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em] text-ink sm:text-[30px]">
            Hai usato tutti i {limite} QR dinamici gratuiti
          </h2>

          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-muted">
            I codici che hai già creato continuano a funzionare. Per crearne
            altri puoi passare a un piano superiore, oppure liberare un posto
            eliminando un QR dinamico dalla dashboard.
          </p>

          <ul className="mt-6 space-y-3">
            {VANTAGGI.map(({ icon: Icona, testo }) => (
              <li key={testo} className="flex items-start gap-3">
                <span className="mt-px flex size-[22px] shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-500">
                  <Icona size={13} strokeWidth={2.6} aria-hidden />
                </span>
                <span className="text-[13.5px] leading-snug text-ink">{testo}</span>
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
            Vedi i piani
          </ButtonLink>

          <p className="mt-3 text-center text-[12.5px] text-ink-muted">
            Si parte da pochi euro al mese · disdici quando vuoi
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-4 text-[12.5px] font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
          >
            Continua con un QR statico
          </button>
        </div>

        <div className="relative order-1 h-40 bg-navy-900 sm:order-2 sm:h-auto">
          <Image
            src="/popup/qr-dinamico-foto.webp"
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 640px) 100vw, 380px"
            className="object-cover object-[center_25%] sm:object-[78%_center]"
          />
        </div>
      </div>
    </Modal>
  );
}

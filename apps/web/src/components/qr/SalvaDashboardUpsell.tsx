'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BarChart3, FolderOpen, RefreshCw } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ButtonLink } from '@/components/ui/Button';

/** Cosa dà la dashboard che il download da soli non dà. */
const VANTAGGI = [
  { icon: FolderOpen, testo: 'Tutti i tuoi QR Code in un posto solo, organizzati in cartelle' },
  { icon: RefreshCw, testo: 'Riscaricali quando vuoi, in PNG, SVG o PDF' },
  { icon: BarChart3, testo: 'Con i QR dinamici, le scansioni giorno per giorno' },
] as const;

/**
 * Invito alla registrazione quando un ospite preme "Salva nella dashboard".
 *
 * Il QR che ha appena creato è già suo: può scaricarlo subito, questo
 * pop-up non lo blocca. Spiega solo che "salvare" vuol dire avere un posto
 * dove ritrovarlo, e quel posto è l'account. Stessa impaginazione degli altri
 * inviti (testo a sinistra, foto a destra): è la stessa famiglia di messaggi.
 */
export function SalvaDashboardUpsell({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Salva nella dashboard" size="lg" bare>
      <div className="grid sm:grid-cols-[1.05fr_0.95fr]">
        <div className="order-2 flex flex-col justify-center p-7 sm:order-1 sm:p-9">
          <p className="text-[12px] font-bold tracking-[0.14em] text-indigo-500 uppercase">
            Account gratuito
          </p>

          <h2 className="mt-3 text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em] text-ink sm:text-[30px]">
            Crea un account per ritrovare i tuoi QR Code
          </h2>

          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-muted">
            Il codice che hai appena creato lo puoi scaricare subito. Per
            averlo anche domani nella tua dashboard, insieme a tutti gli altri,
            serve un account: è gratis e ci vuole un minuto.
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
            to="/registrati"
            variant="primary"
            size="lg"
            fullWidth
            className="mt-7"
            iconRight={<ArrowRight size={16} strokeWidth={2.5} aria-hidden />}
          >
            Registrati gratis
          </ButtonLink>

          <p className="mt-3 text-center text-[12.5px] text-ink-muted">
            Nessuna carta di credito richiesta ·{' '}
            <Link href="/login" className="font-semibold text-indigo-500 hover:underline">
              Ho già un account
            </Link>
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-4 text-[12.5px] font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
          >
            Scarica e basta, per ora
          </button>
        </div>

        <div className="relative order-1 h-40 bg-navy-900 sm:order-2 sm:h-auto">
          <Image
            src="/popup/salva-dashboard-foto.webp"
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 640px) 100vw, 380px"
            className="object-cover object-[center_20%] sm:object-center"
          />
        </div>
      </div>
    </Modal>
  );
}

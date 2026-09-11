'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BarChart3, Check, PencilLine } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ButtonLink } from '@/components/ui/Button';

/** I tre motivi per cui vale la pena registrarsi: quelli che il QR statico non dà. */
const VANTAGGI = [
  { icon: PencilLine, testo: 'Cambia la destinazione anche dopo la stampa' },
  { icon: BarChart3, testo: 'Scansioni, luogo e dispositivo sempre monitorati' },
  { icon: Check, testo: 'Il codice stampato resta valido per sempre' },
] as const;

/**
 * Invito alla registrazione per il QR dinamico.
 *
 * Un QR dinamico non è un disegno diverso: è un link nostro che rimanda alla
 * destinazione, quindi ha bisogno di un account a cui appartenere. Senza
 * sessione il generatore non può produrne uno vero — prima ne restituiva uno
 * *statico* travestito da dinamico, e l'utente si portava a casa un codice non
 * tracciabile e non più modificabile credendo il contrario. Meglio fermarsi
 * qui e dirlo.
 */
export function DynamicQrUpsell({
  open,
  onClose,
  /**
   * `dinamico`: l'ospite ha scelto il QR dinamico.
   * `tipo`: l'ospite è su un tipo riservato agli account (vCard, SMS, testo…),
   * dove non esiste nemmeno la versione statica gratuita.
   */
  motivo = 'dinamico',
}: {
  open: boolean;
  onClose: () => void;
  motivo?: 'dinamico' | 'tipo';
}) {
  const perTipo = motivo === 'tipo';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={perTipo ? 'Serve un account gratuito' : 'Passa al QR dinamico'}
      size="lg"
      bare
    >
      <div className="grid sm:grid-cols-[1.05fr_0.95fr]">
        {/* ------------------------------- testo ------------------------------- */}
        <div className="order-2 flex flex-col justify-center p-7 sm:order-1 sm:p-9">
          <p className="text-[12px] font-bold tracking-[0.14em] text-indigo-500 uppercase">
            {perTipo ? 'Account gratuito' : 'QR dinamico'}
          </p>

          <h2 className="mt-3 text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em] text-ink sm:text-[30px]">
            {perTipo
              ? 'Crea un account gratuito per questo tipo di QR Code'
              : 'Crea un account gratuito per generare QR dinamici'}
          </h2>

          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-muted">
            {perTipo
              ? 'Questo tipo di codice è riservato agli utenti registrati: ci vuole un minuto, ed è gratis. I dati che hai già inserito restano.'
              : 'Il QR dinamico punta a un link tuo che puoi cambiare quando vuoi: per questo ha bisogno di un account a cui appartenere.'}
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

          {/* Uscita onesta: il QR statico resta disponibile subito, senza account. */}
          {perTipo ? (
            <Link
              href="/genera"
              className="mt-4 text-center text-[12.5px] font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
            >
              Vedi i tipi disponibili senza account
            </Link>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="mt-4 text-[12.5px] font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
            >
              Continua con un QR statico
            </button>
          )}
        </div>

        {/* ------------------------------- foto -------------------------------- */}
        {/* Al vivo, senza imbottitura: la foto ha già il suo fondo navy e giallo
            di brand, quindi riempie la mezza colonna invece di galleggiarci
            dentro. `object-cover` con il fuoco spostato a destra tiene dentro
            sia il viso sia il telefono quando il riquadro si stringe: centrata,
            la colonna verticale taglierebbe via il telefono. */}
        <div className="relative order-1 h-40 bg-navy-900 sm:order-2 sm:h-auto">
          <Image
            src="/popup/qr-dinamico-foto.webp"
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 640px) 100vw, 380px"
            className="object-cover object-[center_25%] sm:object-[78%_center]"
            priority
          />
        </div>
      </div>
    </Modal>
  );
}

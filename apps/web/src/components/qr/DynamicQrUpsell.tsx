'use client';

import Image from 'next/image';
import Link from '@/components/i18n/Link';
import { ArrowRight, BarChart3, Check, PencilLine } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ButtonLink } from '@/components/ui/Button';
import { useT } from '@/i18n/Traduzioni';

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
  const tr = useT();
  const perTipo = motivo === 'tipo';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={perTipo ? tr("Serve un account gratuito") : tr("Passa al QR dinamico")}
      size="lg"
      bare
    >
      <div className="grid grid-cols-1 sm:grid-cols-[1.05fr_0.95fr]">
        {/* ------------------------------- testo ------------------------------- */}
        <div className="order-2 flex flex-col justify-center p-7 sm:order-1 sm:p-9">
          <p className="text-label font-semibold text-indigo-500">
            {perTipo ? tr("Account gratuito") : tr("QR dinamico")}
          </p>

          <h2 className="mt-3 text-display-card text-ink">
            {perTipo
              ? tr("Crea un account gratuito per questo tipo di QR Code")
              : tr("Crea un account gratuito per generare QR dinamici")}
          </h2>

          <p className="mt-3 text-body leading-relaxed text-ink-muted">
            {perTipo
              ? tr("Questo tipo di codice è riservato agli utenti registrati: ci vuole un minuto, ed è gratis. I dati che hai già inserito restano.")
              : tr("Il QR dinamico punta a un link tuo che puoi cambiare quando vuoi: per questo ha bisogno di un account a cui appartenere.")}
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
            to="/registrati"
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
            <Link href="/login" className="font-semibold text-indigo-500 hover:underline">
              {tr("Ho già un account")}
            </Link>
          </p>

          {/* Uscita onesta: il QR statico resta disponibile subito, senza account. */}
          {perTipo ? (
            <Link
              href="/genera"
              className="mt-4 text-center text-label font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
            >
              {tr("Vedi i tipi disponibili senza account")}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="mt-4 text-label font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
            >
              {tr("Continua con un QR statico")}
            </button>
          )}
        </div>

        {/* ------------------------------- foto -------------------------------- */}
        {/* Al vivo, senza imbottitura: la foto (Higgsfield) ha il fondo salvia
            del sito, e il riquadro ha lo stesso grigio dietro, così riempie la
            mezza colonna senza bordi. Su mobile la striscia bassa tiene il viso
            (fuoco in alto); da sm in su la colonna verticale la mostra intera. */}
        <div className="relative order-1 h-40 bg-[#adb0ad] sm:order-2 sm:h-auto">
          <Image
            src="/popup/qr-dinamico-foto.webp"
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 640px) 100vw, 380px"
            className="object-cover object-[center_18%] sm:object-center"
            priority
          />
        </div>
      </div>
    </Modal>
  );
}

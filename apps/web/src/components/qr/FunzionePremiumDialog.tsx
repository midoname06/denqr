'use client';

import { ArrowRight, Lock } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ButtonLink } from '@/components/ui/Button';
import { useT } from '@/i18n/Traduzioni';

/** Perché una funzione è chiusa, e quindi cosa proporre. */
export type MotivoBlocco = 'registrati' | 'dinamico' | 'piano';

export interface FunzioneBloccata {
  titolo: string;
  testo: string;
  motivo: MotivoBlocco;
}

const AZIONI: Record<MotivoBlocco, { etichetta: string; verso: string; nota: string }> = {
  registrati: {
    etichetta: 'Registrati gratis',
    verso: '/registrati',
    nota: 'Nessuna carta di credito richiesta.',
  },
  dinamico: {
    etichetta: 'Scopri i QR dinamici',
    verso: '/prezzi',
    nota: 'Torna al passo Dati e scegli “Dinamico”.',
  },
  piano: {
    etichetta: 'Vedi i piani',
    verso: '/prezzi',
    nota: 'Disponibile nei piani a pagamento: nel confronto vedi da quale.',
  },
};

/**
 * Avviso per una funzione non disponibile con l'account corrente.
 *
 * Si apre solo quando l'utente prova ad *accendere* l'interruttore: lasciarlo
 * visibile ma spiegare al momento del clic è più onesto che nasconderlo — chi
 * valuta il prodotto vede cosa può avere, e perché non ce l'ha ora.
 */
export function FunzionePremiumDialog({
  funzione,
  onClose,
}: {
  funzione: FunzioneBloccata | null;
  onClose: () => void;
}) {
  const tr = useT();
  const azione = funzione ? AZIONI[funzione.motivo] : null;

  return (
    <Modal
      open={Boolean(funzione)}
      onClose={onClose}
      title={tr(funzione?.titolo) ?? ''}
      size="sm"
      footer={
        azione && (
          <ButtonLink
            to={azione.verso}
            variant="primary"
            size="md"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            {tr(azione.etichetta)}
          </ButtonLink>
        )
      }
    >
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-500">
          <Lock size={17} aria-hidden />
        </span>
        <div>
          <p className="text-body leading-relaxed text-ink-muted">{tr(funzione?.testo)}</p>
          {azione && (
            <p className="mt-2 text-label text-ink-subtle">{tr(azione.nota)}</p>
          )}
        </div>
      </div>
    </Modal>
  );
}

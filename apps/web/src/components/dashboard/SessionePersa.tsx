'use client';

import { WifiOff } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

/**
 * Mostrato quando `/me` non risponde per un problema di rete o server (non un
 * 401): la sessione può essere ancora valida, quindi si offre "Riprova"
 * invece di buttare l'utente al login.
 */
export function SessionePersa({ onRiprova }: { onRiprova: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <Card padding="lg" className="w-full max-w-[420px] text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-pill bg-amber-100 text-amber-600">
          <WifiOff size={22} strokeWidth={2} />
        </div>
        <h1 className="mt-4 text-[21px] font-extrabold text-ink">Connessione interrotta</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
          Non riusciamo a raggiungere il server. La tua sessione è probabilmente
          ancora attiva: riprova tra qualche istante.
        </p>
        <Button variant="primary" size="lg" fullWidth className="mt-6" onClick={onRiprova}>
          Riprova
        </Button>
      </Card>
    </div>
  );
}

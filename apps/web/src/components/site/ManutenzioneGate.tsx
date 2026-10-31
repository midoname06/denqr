'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from '@/components/i18n/Link';
import { usePercorso } from '@/i18n/usePercorso';
import { useT } from '@/i18n/Traduzioni';
import { Construction, QrCode } from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { useSession } from '@/hooks/useSession';
import { getStato } from '@/services/statoService';

/**
 * Modalità manutenzione lato sito.
 *
 * Legge `/stato` (pubblico) all'apertura e ogni minuto. Se è attiva, i
 * clienti vedono la pagina di cortesia al posto di qualsiasi contenuto;
 * lo staff continua a navigare con un banner rosso in cima. `/admin` e
 * `/login` restano sempre raggiungibili, così lo staff può entrare.
 * I QR (qr.denqr.com) non passano di qui e non si fermano mai.
 */
export const EVENTO_STATO = 'denqr:stato';

export function ManutenzioneGate({ children }: { children: ReactNode }) {
  const pathname = usePercorso();
  const [stato, setStato] = useState<{ attiva: boolean; messaggio: string } | null>(null);

  useEffect(() => {
    let attivo = true;
    const leggi = () =>
      getStato()
        .then((res) => attivo && setStato(res.manutenzione))
        // Se l'API non risponde non si blocca nessuno: il sito resta com'è.
        .catch(() => attivo && setStato((prec) => prec ?? { attiva: false, messaggio: '' }));
    void leggi();
    const timer = setInterval(leggi, 60_000);
    // Lo staff che cambia stato dal pannello non deve aspettare il prossimo giro.
    const subito = () => void leggi();
    window.addEventListener(EVENTO_STATO, subito);
    return () => {
      attivo = false;
      clearInterval(timer);
      window.removeEventListener(EVENTO_STATO, subito);
    };
  }, []);

  if (!stato?.attiva) return <>{children}</>;

  const sempreAperta = pathname.startsWith('/admin') || pathname === '/login';
  return (
    <GateStaff messaggio={stato.messaggio} sempreAperta={sempreAperta}>
      {children}
    </GateStaff>
  );
}

function GateStaff({
  children,
  messaggio,
  sempreAperta,
}: {
  children: ReactNode;
  messaggio: string;
  sempreAperta: boolean;
}) {
  const { status, me } = useSession({ redirect: false });
  const staff = status === 'authenticated' && me?.user.isAdmin === true;

  if (staff || sempreAperta) {
    return (
      <>
        <div
          role="status"
          className="sticky top-0 z-100 flex items-center justify-center gap-2 bg-red-500 px-4 py-2 text-center text-label font-bold text-white"
        >
          <Construction size={14} aria-hidden />
          Sito in manutenzione: i clienti vedono la pagina di cortesia.
          {staff && (
            <Link href="/admin/manutenzione" className="underline underline-offset-2">
              Gestisci
            </Link>
          )}
        </div>
        {children}
      </>
    );
  }

  if (status === 'loading') return null;

  return <PaginaManutenzione messaggio={messaggio} />;
}

function PaginaManutenzione({ messaggio }: { messaggio: string }) {
  const tr = useT();
  return (
    <main className="flex min-h-screen flex-col bg-navy-900 text-white">
      <div className="px-6 py-6 sm:px-10">
        <Logo tone="dark" />
      </div>
      <div className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="max-w-xl text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-pill bg-yellow-500 text-navy-900">
            <Construction size={30} strokeWidth={2.2} aria-hidden />
          </span>
          <h1 className="mt-8 text-[34px] leading-tight font-black tracking-[-0.01em] sm:text-[44px]">
            {tr('Torniamo tra poco')}
          </h1>
          <p className="mt-4 text-body-lg leading-relaxed text-white/75">{messaggio}</p>

          <div className="mt-10 inline-flex items-start gap-3 rounded-card border border-navy-600 bg-navy-800 px-5 py-4 text-left">
            <QrCode size={22} className="mt-0.5 shrink-0 text-yellow-500" aria-hidden />
            <p className="text-body leading-relaxed text-white/85">
              <strong className="text-white">{tr('I tuoi QR Code funzionano regolarmente.')}</strong>{' '}
              {tr('Chi li inquadra arriva a destinazione come sempre: è chiuso solo il sito per creare e gestire i codici.')}
            </p>
          </div>

          <p className="mt-10 text-label text-white/40">
            {tr('Staff DenQr?')}{' '}
            <Link href="/login" className="underline underline-offset-2 hover:text-white/70">
              {tr('Accedi')}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

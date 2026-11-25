'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, BellRing, Gem, LifeBuoy, UserPlus, X } from 'lucide-react';
import { getAdminNotifiche, type AdminNotifiche } from '@/services/adminService';
import { cn } from '@/utils/cn';

/**
 * Notifiche del pannello staff: nuovi utenti, nuovi ticket e nuovi abbonamenti
 * a pagamento.
 *
 * L'ultima volta che lo staff li ha "visti" resta nel browser (una data per
 * tipo). Il pannello chiede all'API cosa è arrivato dopo, ogni 30 secondi
 * finché la scheda è aperta in primo piano. Aprire la lista Utenti,
 * Supporto o Abbonamenti, oppure "Segna come lette", azzera il conteggio.
 */

type Tipo = 'utenti' | 'ticket' | 'abbonamenti';

const CHIAVE: Record<Tipo, string> = {
  utenti: 'admin.notifiche.utenti',
  ticket: 'admin.notifiche.ticket',
  abbonamenti: 'admin.notifiche.abbonamenti',
};

/** Lista che, aperta, segna come visto ciascun tipo. */
const PAGINA: Record<Tipo, string> = {
  utenti: '/admin/utenti',
  ticket: '/admin/supporto',
  abbonamenti: '/admin/abbonamenti',
};
const TIPI: Tipo[] = ['utenti', 'ticket', 'abbonamenti'];
const INTERVALLO_MS = 30_000;
/** Al primo accesso da un browser si vedono gli arrivi delle ultime 24 ore. */
const PRIMA_VOLTA_MS = 24 * 60 * 60 * 1000;

function leggiVisto(tipo: Tipo): string {
  try {
    const v = window.localStorage.getItem(CHIAVE[tipo]);
    if (v && !Number.isNaN(Date.parse(v))) return v;
  } catch {
    /* storage non disponibile */
  }
  return new Date(Date.now() - PRIMA_VOLTA_MS).toISOString();
}

function scriviVisto(tipo: Tipo, iso: string) {
  try {
    window.localStorage.setItem(CHIAVE[tipo], iso);
  } catch {
    /* storage non disponibile */
  }
}

export interface Avviso {
  id: string;
  tipo: Tipo;
  titolo: string;
  testo: string;
  href: string;
}

export interface StatoNotifiche {
  dati: AdminNotifiche | null;
  nuoviUtenti: number;
  nuoviTicket: number;
  nuoviAbbonamenti: number;
  totale: number;
  avvisi: Avviso[];
  chiudiAvviso: (id: string) => void;
  segnaViste: (tipo?: Tipo) => void;
}

export function useNotificheStaff(pathname: string, attivo: boolean): StatoNotifiche {
  const [dati, setDati] = useState<AdminNotifiche | null>(null);
  const [avvisi, setAvvisi] = useState<Avviso[]>([]);
  /** Id già visti in questa scheda: un avviso compare una volta sola. */
  const conosciuti = useRef<Set<string> | null>(null);
  const percorso = useRef(pathname);
  percorso.current = pathname;

  const segnaViste = useCallback((tipo?: Tipo) => {
    const ora = new Date().toISOString();
    const tipi: Tipo[] = tipo ? [tipo] : TIPI;
    for (const t of tipi) scriviVisto(t, ora);
    setDati((d) => {
      if (!d) return d;
      return {
        ...d,
        utenti: d.utenti && tipi.includes('utenti') ? { nuovi: 0, ultimi: [] } : d.utenti,
        ticket: d.ticket && tipi.includes('ticket') ? { nuovi: 0, ultimi: [] } : d.ticket,
        abbonamenti: d.abbonamenti && tipi.includes('abbonamenti') ? { nuovi: 0, ultimi: [] } : d.abbonamenti,
      };
    });
    setAvvisi((a) => a.filter((x) => !tipi.includes(x.tipo)));
  }, []);

  const carica = useCallback(async () => {
    let risposta: AdminNotifiche;
    try {
      risposta = await getAdminNotifiche({
        utentiDal: leggiVisto('utenti'),
        ticketDal: leggiVisto('ticket'),
        abbonamentiDal: leggiVisto('abbonamenti'),
      });
    } catch {
      return; // rete o sessione: si riprova al giro dopo
    }

    // Chi sta già guardando la lista non ha bisogno dell'avviso.
    for (const t of TIPI) {
      if (percorso.current.startsWith(PAGINA[t]) && risposta[t]) {
        scriviVisto(t, risposta.ora);
        risposta = { ...risposta, [t]: { nuovi: 0, ultimi: [] } };
      }
    }

    const arrivati: Avviso[] = [
      ...(risposta.utenti?.ultimi ?? []).map((u) => ({
        id: `u:${u.id}`,
        tipo: 'utenti' as const,
        titolo: 'Nuovo utente',
        testo: u.name ? `${u.name} · ${u.email}` : u.email,
        href: `/admin/utenti/${u.id}`,
      })),
      ...(risposta.ticket?.ultimi ?? []).map((t) => ({
        id: `t:${t.id}`,
        tipo: 'ticket' as const,
        titolo: `Nuovo ticket #${t.numero}`,
        testo: `${t.oggetto} · ${t.nome}`,
        href: `/admin/supporto/${t.id}`,
      })),
      ...(risposta.abbonamenti?.ultimi ?? []).map((a) => ({
        id: `a:${a.id}`,
        tipo: 'abbonamenti' as const,
        titolo: `Nuovo abbonamento ${a.piano}`.trim(),
        testo: [a.importo, a.org || a.email].filter(Boolean).join(' · '),
        href: `/admin/utenti/${a.ownerId}`,
      })),
    ];

    if (conosciuti.current === null) {
      // Primo giro: quelli già in attesa finiscono nel contatore, senza avvisi a comparsa.
      conosciuti.current = new Set(arrivati.map((a) => a.id));
    } else {
      const nuovi = arrivati.filter((a) => !conosciuti.current!.has(a.id));
      for (const a of nuovi) conosciuti.current.add(a.id);
      if (nuovi.length > 0) {
        setAvvisi((prima) => [...nuovi, ...prima].slice(0, 4));
        avvisaBrowser(nuovi);
      }
    }
    setDati(risposta);
  }, []);

  useEffect(() => {
    if (!attivo) return;
    void carica();
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void carica();
    }, INTERVALLO_MS);
    const alRitorno = () => {
      if (document.visibilityState === 'visible') void carica();
    };
    // Un'altra scheda del pannello ha segnato come lette: si riallinea.
    const daAltraScheda = (e: StorageEvent) => {
      if (e.key && Object.values(CHIAVE).includes(e.key)) void carica();
    };
    document.addEventListener('visibilitychange', alRitorno);
    window.addEventListener('storage', daAltraScheda);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', alRitorno);
      window.removeEventListener('storage', daAltraScheda);
    };
  }, [carica, attivo]);

  // Entrare nella lista Utenti, Supporto o Abbonamenti le segna come viste.
  useEffect(() => {
    for (const t of TIPI) if (pathname === PAGINA[t]) segnaViste(t);
  }, [pathname, segnaViste]);

  const nuoviUtenti = dati?.utenti?.nuovi ?? 0;
  const nuoviTicket = dati?.ticket?.nuovi ?? 0;
  const nuoviAbbonamenti = dati?.abbonamenti?.nuovi ?? 0;
  const totale = nuoviUtenti + nuoviTicket + nuoviAbbonamenti;

  // Il numero resta visibile anche dal titolo della scheda.
  useEffect(() => {
    const pulito = document.title.replace(/^\(\d+\+?\)\s*/, '');
    document.title = totale > 0 ? `(${totale > 99 ? '99+' : totale}) ${pulito}` : pulito;
  }, [totale, pathname]);

  // Gli avvisi a comparsa si chiudono da soli dopo 8 secondi.
  useEffect(() => {
    if (avvisi.length === 0) return;
    const id = window.setTimeout(() => setAvvisi((a) => a.slice(0, -1)), 8000);
    return () => window.clearTimeout(id);
  }, [avvisi]);

  const chiudiAvviso = useCallback((id: string) => setAvvisi((a) => a.filter((x) => x.id !== id)), []);

  return { dati, nuoviUtenti, nuoviTicket, nuoviAbbonamenti, totale, avvisi, chiudiAvviso, segnaViste };
}

function avvisaBrowser(nuovi: Avviso[]) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  if (document.visibilityState === 'visible') return; // c'è già l'avviso nella pagina
  try {
    const n =
      nuovi.length === 1
        ? new Notification(`DenQr staff · ${nuovi[0]!.titolo}`, { body: nuovi[0]!.testo, tag: nuovi[0]!.id })
        : new Notification('DenQr staff', { body: `${nuovi.length} nuove notifiche` });
    n.onclick = () => {
      window.focus();
      window.location.href = nuovi.length === 1 ? nuovi[0]!.href : '/admin';
    };
  } catch {
    /* alcuni browser non permettono new Notification: resta l'avviso in pagina */
  }
}

function quando(iso: string): string {
  const min = Math.round((Date.now() - Date.parse(iso)) / 60_000);
  if (min < 1) return 'ora';
  if (min < 60) return `${min} min fa`;
  const ore = Math.round(min / 60);
  if (ore < 24) return `${ore} h fa`;
  return new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
}

/** Pallino con il numero, per la campanella e per le voci della sidebar. */
export function Contatore({ n, className }: { n: number; className?: string }) {
  if (n <= 0) return null;
  return (
    <span
      className={cn(
        'inline-flex min-w-5 items-center justify-center rounded-pill bg-red-500 px-1.5 text-[11px] leading-5 font-bold text-white tabular-nums',
        className,
      )}
    >
      {n > 99 ? '99+' : n}
    </span>
  );
}

/** Campanella in testata con l'elenco degli ultimi arrivi. */
export function CampanellaStaff({ stato }: { stato: StatoNotifiche }) {
  const [aperta, setAperta] = useState(false);
  const [permesso, setPermesso] = useState<NotificationPermission | 'assente'>('assente');
  const radice = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPermesso(typeof Notification === 'undefined' ? 'assente' : Notification.permission);
  }, []);

  useEffect(() => {
    if (!aperta) return;
    const fuori = (e: MouseEvent) => {
      if (!radice.current?.contains(e.target as Node)) setAperta(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAperta(false);
    document.addEventListener('mousedown', fuori);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', fuori);
      document.removeEventListener('keydown', esc);
    };
  }, [aperta]);

  const { dati, totale } = stato;
  const utenti = dati?.utenti?.ultimi ?? [];
  const ticket = dati?.ticket?.ultimi ?? [];
  const altriUtenti = (dati?.utenti?.nuovi ?? 0) - utenti.length;
  const altriTicket = (dati?.ticket?.nuovi ?? 0) - ticket.length;
  const abbonamenti = dati?.abbonamenti?.ultimi ?? [];
  const altriAbbonamenti = (dati?.abbonamenti?.nuovi ?? 0) - abbonamenti.length;

  return (
    <div ref={radice} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={aperta}
        aria-label={totale > 0 ? `Notifiche: ${totale} nuove` : 'Notifiche'}
        title="Notifiche"
        onClick={() => setAperta((v) => !v)}
        className="relative flex size-10 items-center justify-center rounded-pill text-ink transition-colors hover:bg-canvas"
      >
        {totale > 0 ? <BellRing size={19} strokeWidth={2} /> : <Bell size={19} strokeWidth={2} />}
        <Contatore n={totale} className="absolute -top-0.5 -right-0.5" />
      </button>

      {aperta && (
        <div
          role="dialog"
          aria-label="Notifiche"
          className="animate-fade-up absolute right-0 z-50 mt-2 w-[min(360px,calc(100vw-32px))] rounded-card border border-line bg-surface shadow-pop"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-body font-bold text-ink">Notifiche</p>
            {totale > 0 && (
              <button
                type="button"
                className="text-label font-semibold text-indigo-500 hover:underline"
                onClick={() => stato.segnaViste()}
              >
                Segna come lette
              </button>
            )}
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-1.5">
            {totale === 0 && (
              <p className="px-3 py-8 text-center text-body text-ink-muted">Nessuna novità da vedere.</p>
            )}

            {abbonamenti.length > 0 && (
              <Gruppo
                titolo="Nuovi abbonamenti"
                href="/admin/abbonamenti"
                altri={altriAbbonamenti}
                onVai={() => setAperta(false)}
              >
                {abbonamenti.map((a) => (
                  <Riga
                    key={a.id}
                    href={`/admin/utenti/${a.ownerId}`}
                    icona={<Gem size={16} strokeWidth={2} />}
                    tono="lime"
                    titolo={[a.piano, a.importo, a.annuale ? 'annuale' : ''].filter(Boolean).join(' · ')}
                    testo={a.org ? `${a.org} · ${a.email}` : a.email}
                    quando={quando(a.createdAt)}
                    onVai={() => setAperta(false)}
                  />
                ))}
              </Gruppo>
            )}

            {ticket.length > 0 && (
              <Gruppo titolo="Nuovi ticket" href="/admin/supporto" altri={altriTicket} onVai={() => setAperta(false)}>
                {ticket.map((t) => (
                  <Riga
                    key={t.id}
                    href={`/admin/supporto/${t.id}`}
                    icona={<LifeBuoy size={16} strokeWidth={2} />}
                    tono={t.priorita === 'urgente' || t.priorita === 'alta' ? 'rosso' : 'blu'}
                    titolo={`#${t.numero} · ${t.oggetto}`}
                    testo={t.nome}
                    quando={quando(t.createdAt)}
                    onVai={() => setAperta(false)}
                  />
                ))}
              </Gruppo>
            )}

            {utenti.length > 0 && (
              <Gruppo titolo="Nuovi utenti" href="/admin/utenti" altri={altriUtenti} onVai={() => setAperta(false)}>
                {utenti.map((u) => (
                  <Riga
                    key={u.id}
                    href={`/admin/utenti/${u.id}`}
                    icona={<UserPlus size={16} strokeWidth={2} />}
                    tono="verde"
                    titolo={u.name || u.email}
                    testo={u.email}
                    quando={quando(u.createdAt)}
                    onVai={() => setAperta(false)}
                  />
                ))}
              </Gruppo>
            )}
          </div>

          {permesso === 'default' && (
            <div className="border-t border-line px-4 py-3">
              <button
                type="button"
                className="text-label font-semibold text-indigo-500 hover:underline"
                onClick={() => {
                  void Notification.requestPermission().then(setPermesso);
                }}
              >
                Ricevi gli avvisi anche quando la scheda è in secondo piano
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Gruppo({
  titolo,
  href,
  altri,
  onVai,
  children,
}: {
  titolo: string;
  href: string;
  altri: number;
  onVai: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="py-1">
      <p className="px-3 pt-1 pb-1.5 text-caption font-bold tracking-[0.08em] text-ink-muted uppercase">{titolo}</p>
      <ul>{children}</ul>
      {altri > 0 && (
        <Link href={href} onClick={onVai} className="block px-3 py-1.5 text-label font-semibold text-indigo-500 hover:underline">
          Altri {altri} · vedi tutti
        </Link>
      )}
    </div>
  );
}

const TONI = {
  verde: 'bg-green-100 text-green-600',
  blu: 'bg-indigo-100 text-indigo-500',
  rosso: 'bg-red-100 text-red-500',
  lime: 'bg-yellow-100 text-yellow-600',
} as const;

function Riga({
  href,
  icona,
  tono,
  titolo,
  testo,
  quando: q,
  onVai,
}: {
  href: string;
  icona: React.ReactNode;
  tono: keyof typeof TONI;
  titolo: string;
  testo: string;
  quando: string;
  onVai: () => void;
}) {
  return (
    <li>
      <Link href={href} onClick={onVai} className="flex items-start gap-3 rounded-input px-3 py-2 transition-colors hover:bg-canvas">
        <span className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-pill', TONI[tono])}>{icona}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body font-semibold text-ink">{titolo}</span>
          <span className="block truncate text-label text-ink-muted">{testo}</span>
        </span>
        <span className="shrink-0 text-caption text-ink-muted">{q}</span>
      </Link>
    </li>
  );
}

const ICONA_AVVISO: Record<Tipo, { icona: React.ReactNode; tono: string }> = {
  utenti: { icona: <UserPlus size={17} strokeWidth={2} />, tono: TONI.verde },
  ticket: { icona: <LifeBuoy size={17} strokeWidth={2} />, tono: TONI.blu },
  abbonamenti: { icona: <Gem size={17} strokeWidth={2} />, tono: TONI.lime },
};

/** Avvisi a comparsa in basso a destra quando arriva qualcosa di nuovo. */
export function AvvisiStaff({ stato }: { stato: StatoNotifiche }) {
  if (stato.avvisi.length === 0) return null;
  return (
    <div aria-live="polite" className="fixed right-4 bottom-4 z-100 flex w-[min(340px,calc(100vw-32px))] flex-col gap-2">
      {stato.avvisi.map((a) => (
        <div key={a.id} className="animate-fade-up flex items-start gap-3 rounded-card border border-line bg-surface p-3 shadow-pop">
          <span
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-pill',
              ICONA_AVVISO[a.tipo].tono,
            )}
          >
            {ICONA_AVVISO[a.tipo].icona}
          </span>
          <Link href={a.href} onClick={() => stato.chiudiAvviso(a.id)} className="min-w-0 flex-1">
            <span className="block text-body font-bold text-ink">{a.titolo}</span>
            <span className="block truncate text-label text-ink-muted">{a.testo}</span>
          </Link>
          <button
            type="button"
            aria-label="Chiudi"
            className="rounded-input p-1 text-ink-muted hover:bg-canvas hover:text-ink"
            onClick={() => stato.chiudiAvviso(a.id)}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

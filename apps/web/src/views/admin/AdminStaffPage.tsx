'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { KeyRound, MonitorSmartphone, Search, ShieldAlert, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import {
  listAdminLoginAttempts,
  listAdminStaff,
  listAdminStaffSessions,
  revokeAdminStaffSession,
  searchAdminStaffCandidates,
  setAdminStaffRole,
  type AdminLoginAttempt,
  type AdminStaffRow,
  type AdminStaffSession,
} from '@/services/adminService';
import { useSession } from '@/hooks/useSession';
import { friendlyError } from '@/lib/api';
import { RUOLI_STAFF, nomeRuolo, type StaffRole } from '@/lib/staff';
import { formatDateTime } from '@/utils/format';
import { cn } from '@/utils/cn';

const TABS = [
  { id: 'ruoli', label: 'Ruoli', icon: <Users size={14} /> },
  { id: 'sessioni', label: 'Sessioni attive', icon: <MonitorSmartphone size={14} /> },
  { id: 'sicurezza', label: 'Accessi e sicurezza', icon: <ShieldCheck size={14} /> },
];

const TONO_RUOLO: Record<StaffRole, 'red' | 'indigo' | 'green' | 'neutral'> = {
  super_admin: 'red',
  admin: 'indigo',
  support: 'green',
  editor: 'neutral',
};

/** Admin → Staff & Permessi: chi è staff, con quale ruolo, e chi sta entrando. */
export function AdminStaffPage() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = params.get('tab') ?? 'ruoli';

  return (
    <>
      <PageHeader
        title="Staff & Permessi"
        description="Ruoli del pannello, sessioni aperte dello staff e tentativi di accesso alla piattaforma."
      />
      <Tabs
        items={TABS}
        value={tab}
        onChange={(id) => router.replace(id === 'ruoli' ? '/admin/staff' : `/admin/staff?tab=${id}`)}
        variant="underline"
        className="mb-5"
      />
      {tab === 'ruoli' && <Ruoli />}
      {tab === 'sessioni' && <Sessioni />}
      {tab === 'sicurezza' && <Sicurezza />}
    </>
  );
}

/* ----------------------------------------------------------------- ruoli -- */

function Ruoli() {
  const { me } = useSession({ redirect: false });
  const [staff, setStaff] = useState<AdminStaffRow[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [aggiungi, setAggiungi] = useState(false);
  const [daRimuovere, setDaRimuovere] = useState<AdminStaffRow | null>(null);
  const [occupato, setOccupato] = useState<string | null>(null);

  const carica = useCallback(() => {
    return listAdminStaff()
      .then((res) => setStaff(res.staff))
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare lo staff.')));
  }, []);

  useEffect(() => {
    void carica();
  }, [carica]);

  async function cambiaRuolo(u: AdminStaffRow, ruolo: StaffRole | null) {
    setOccupato(u.id);
    setErrore(null);
    setAvviso(null);
    try {
      await setAdminStaffRole(u.id, ruolo);
      setAvviso(ruolo ? `${u.name} ora è ${nomeRuolo(ruolo)}.` : `${u.name} non fa più parte dello staff.`);
      setDaRimuovere(null);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Modifica non riuscita.'));
    } finally {
      setOccupato(null);
    }
  }

  const colonne: Column<AdminStaffRow>[] = [
    {
      key: 'utente',
      header: 'Membro',
      render: (u) => (
        <Link href={`/admin/utenti/${u.id}`} className="block min-w-0 hover:text-indigo-500">
          <span className="block truncate text-[13px] font-semibold text-ink">
            {u.name}
            {u.id === me?.user.id && <span className="ml-1.5 text-[11px] font-normal text-ink-subtle">(tu)</span>}
          </span>
          <span className="block truncate text-[11.5px] text-ink-muted">{u.email}</span>
        </Link>
      ),
    },
    {
      key: 'ruolo',
      header: 'Ruolo',
      render: (u) =>
        u.id === me?.user.id ? (
          <Badge tone={u.staffRole ? TONO_RUOLO[u.staffRole] : 'neutral'}>{nomeRuolo(u.staffRole)}</Badge>
        ) : (
          <Select
            value={u.staffRole ?? ''}
            options={RUOLI_STAFF.map((r) => ({ value: r.value, label: r.label }))}
            disabled={occupato === u.id}
            onChange={(e) => void cambiaRuolo(u, e.target.value as StaffRole)}
            containerClassName="w-40"
          />
        ),
    },
    {
      key: 'stato',
      header: 'Stato',
      render: (u) => (
        <span className="block">
          {u.suspendedAt ? <Badge tone="red">Sospeso</Badge> : <Badge tone="green">Attivo</Badge>}
          <span className="mt-1 block text-[11px] text-ink-subtle">
            {u.sessioniAttive} {u.sessioniAttive === 1 ? 'sessione aperta' : 'sessioni aperte'}
          </span>
        </span>
      ),
    },
    {
      key: 'totp',
      header: '2FA',
      render: (u) => (
        <Badge tone={u.totpAttivo ? 'green' : 'neutral'}>{u.totpAttivo ? 'Attiva' : 'No'}</Badge>
      ),
    },
    {
      key: 'login',
      header: 'Ultimo accesso',
      render: (u) => <span className="text-[12px] text-ink-muted">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Mai'}</span>,
    },
    {
      key: 'azioni',
      header: '',
      align: 'right',
      render: (u) =>
        u.id === me?.user.id ? null : (
          <Button variant="ghost" size="sm" onClick={() => setDaRimuovere(u)} disabled={occupato === u.id}>
            Rimuovi
          </Button>
        ),
    },
  ];

  return (
    <>
      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{avviso}</Alert>}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {RUOLI_STAFF.map((r) => (
          <Card key={r.value} padding="sm">
            <div className="flex items-center justify-between gap-2">
              <Badge tone={TONO_RUOLO[r.value]}>{r.label}</Badge>
              <span className="text-[13px] font-bold text-ink">{staff ? staff.filter((s) => s.staffRole === r.value).length : '—'}</span>
            </div>
            <p className="mt-2 text-[12px] leading-snug text-ink-muted">{r.descrizione}</p>
          </Card>
        ))}
      </div>

      <Card padding="none">
        <div className="flex items-center justify-between gap-3 border-b border-line p-4">
          <p className="text-[13px] font-semibold text-ink">{staff ? `${staff.length} membri dello staff` : 'Staff'}</p>
          <Button variant="primary" size="sm" iconLeft={<UserPlus size={14} />} onClick={() => setAggiungi(true)}>
            Aggiungi allo staff
          </Button>
        </div>
        {!staff ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Table columns={colonne} rows={staff} />
        )}
      </Card>

      <Card padding="md" className="mt-4">
        <div className="flex items-start gap-3">
          <KeyRound size={18} className="mt-0.5 shrink-0 text-ink-subtle" aria-hidden />
          <div>
            <p className="text-[13px] font-bold text-ink">Verifica in due passaggi</p>
            <p className="mt-1 text-[12.5px] text-ink-muted">
              Ogni membro dello staff la attiva da Dashboard → Impostazioni → Sicurezza (app di autenticazione + codici
              di recupero). Vale anche per l’accesso con Google. La colonna “2FA” qui sopra mostra chi l’ha già fatto.
            </p>
          </div>
        </div>
      </Card>

      {aggiungi && (
        <ModaleAggiungi
          onClose={() => setAggiungi(false)}
          onFatto={(nome, ruolo) => {
            setAggiungi(false);
            setAvviso(`${nome} aggiunto allo staff come ${nomeRuolo(ruolo)}.`);
            void carica();
          }}
        />
      )}

      <Modal
        open={daRimuovere !== null}
        onClose={() => setDaRimuovere(null)}
        title="Togliere dallo staff?"
        description={daRimuovere ? `${daRimuovere.name} perderà l'accesso al pannello e le sue sessioni verranno chiuse subito. L'account cliente resta.` : undefined}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDaRimuovere(null)}>
              Annulla
            </Button>
            <Button variant="dark" loading={occupato === daRimuovere?.id} onClick={() => daRimuovere && void cambiaRuolo(daRimuovere, null)}>
              Rimuovi dallo staff
            </Button>
          </div>
        }
      >
        <span />
      </Modal>
    </>
  );
}

function ModaleAggiungi({ onClose, onFatto }: { onClose: () => void; onFatto: (nome: string, ruolo: StaffRole) => void }) {
  const [q, setQ] = useState('');
  const [risultati, setRisultati] = useState<{ id: string; email: string; name: string }[]>([]);
  const [scelto, setScelto] = useState<{ id: string; email: string; name: string } | null>(null);
  const [ruolo, setRuolo] = useState<StaffRole>('support');
  const [salvo, setSalvo] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    if (q.trim().length < 2) return setRisultati([]);
    const t = setTimeout(() => {
      searchAdminStaffCandidates(q.trim())
        .then((res) => setRisultati(res.utenti))
        .catch(() => setRisultati([]));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  async function conferma() {
    if (!scelto) return;
    setSalvo(true);
    setErrore(null);
    try {
      await setAdminStaffRole(scelto.id, ruolo);
      onFatto(scelto.name, ruolo);
    } catch (err) {
      setErrore(friendlyError(err, 'Non riuscito.'));
    } finally {
      setSalvo(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Aggiungi allo staff"
      description="Cerca un utente già registrato su DenQr e assegnagli un ruolo."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Annulla
          </Button>
          <Button variant="primary" onClick={conferma} loading={salvo} disabled={!scelto}>
            Aggiungi come {nomeRuolo(ruolo)}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {errore && <Alert tone="error">{errore}</Alert>}
        {scelto ? (
          <div className="flex items-center justify-between gap-3 rounded-card border border-line bg-canvas px-4 py-3">
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold text-ink">{scelto.name}</span>
              <span className="block truncate text-[11.5px] text-ink-muted">{scelto.email}</span>
            </span>
            <Button variant="ghost" size="sm" onClick={() => setScelto(null)}>
              Cambia
            </Button>
          </div>
        ) : (
          <>
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nome o email…"
              iconLeft={<Search size={15} />}
              autoFocus
            />
            {risultati.length > 0 && (
              <ul className="divide-y divide-line rounded-card border border-line">
                {risultati.map((u) => (
                  <li key={u.id}>
                    <button
                      type="button"
                      onClick={() => setScelto(u)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-canvas"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold text-ink">{u.name}</span>
                        <span className="block truncate text-[11.5px] text-ink-muted">{u.email}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {q.trim().length >= 2 && risultati.length === 0 && (
              <p className="text-[12.5px] text-ink-muted">Nessun utente trovato (chi è già staff non compare).</p>
            )}
          </>
        )}
        <Select
          label="Ruolo"
          value={ruolo}
          options={RUOLI_STAFF.map((r) => ({ value: r.value, label: r.label }))}
          onChange={(e) => setRuolo(e.target.value as StaffRole)}
          hint={RUOLI_STAFF.find((r) => r.value === ruolo)?.descrizione}
        />
      </div>
    </Modal>
  );
}

/* -------------------------------------------------------------- sessioni -- */

function Sessioni() {
  const { me } = useSession({ redirect: false });
  const [sessioni, setSessioni] = useState<AdminStaffSession[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [revoco, setRevoco] = useState<string | null>(null);

  const carica = useCallback(() => {
    return listAdminStaffSessions()
      .then((res) => setSessioni(res.sessioni))
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare le sessioni.')));
  }, []);

  useEffect(() => {
    void carica();
  }, [carica]);

  async function revoca(id: string) {
    setRevoco(id);
    try {
      await revokeAdminStaffSession(id);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Revoca non riuscita.'));
    } finally {
      setRevoco(null);
    }
  }

  const colonne: Column<AdminStaffSession>[] = [
    {
      key: 'utente',
      header: 'Membro',
      render: (s) => (
        <span className="block min-w-0">
          <span className="block truncate text-[13px] font-semibold text-ink">{s.utente.name}</span>
          <span className="block truncate text-[11.5px] text-ink-muted">
            {s.utente.email} · {nomeRuolo(s.utente.staffRole)}
          </span>
        </span>
      ),
    },
    {
      key: 'dispositivo',
      header: 'Dispositivo',
      render: (s) => (
        <span className="block">
          <span className="block text-[12.5px] text-ink">{descriviUserAgent(s.userAgent)}</span>
          <span className="block font-mono text-[11px] text-ink-subtle">{s.ip ?? 'IP sconosciuto'}</span>
        </span>
      ),
    },
    {
      key: 'creata',
      header: 'Accesso',
      render: (s) => <span className="text-[12px] text-ink-muted">{formatDateTime(s.createdAt)}</span>,
    },
    {
      key: 'scade',
      header: 'Scade',
      render: (s) => <span className="text-[12px] text-ink-muted">{formatDateTime(s.expiresAt)}</span>,
    },
    {
      key: 'azioni',
      header: '',
      align: 'right',
      render: (s) => (
        <Button variant="ghost" size="sm" loading={revoco === s.id} onClick={() => void revoca(s.id)}>
          {s.utente.id === me?.user.id ? 'Chiudi' : 'Revoca'}
        </Button>
      ),
    },
  ];

  return (
    <>
      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}
      <Card padding="none">
        {!sessioni ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Table columns={colonne} rows={sessioni} empty={<EmptyState icon={MonitorSmartphone} title="Nessuna sessione" description="Nessun membro dello staff è connesso." />} />
        )}
      </Card>
    </>
  );
}

function descriviUserAgent(ua: string | null): string {
  if (!ua) return 'Dispositivo sconosciuto';
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const so = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : '';
  return so ? `${browser} su ${so}` : browser;
}

/* ------------------------------------------------------------- sicurezza -- */

const MOTIVI: Record<string, string> = {
  utente_inesistente: 'Email non registrata',
  password_errata: 'Password sbagliata',
  sospeso: 'Account sospeso',
  success: 'Riuscito',
};

function Sicurezza() {
  const [dati, setDati] = useState<{ tentativi: AdminLoginAttempt[]; sospetti: { ip: string; falliti1h: number }[] } | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [soloFalliti, setSoloFalliti] = useState(false);

  useEffect(() => {
    listAdminLoginAttempts()
      .then(setDati)
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare i tentativi di accesso.')));
  }, []);

  const colonne: Column<AdminLoginAttempt>[] = [
    {
      key: 'quando',
      header: 'Quando',
      width: '170px',
      render: (t) => <span className="text-[12px] text-ink">{formatDateTime(t.createdAt)}</span>,
    },
    {
      key: 'email',
      header: 'Email',
      render: (t) => <span className="text-[12.5px] text-ink">{t.email}</span>,
    },
    {
      key: 'esito',
      header: 'Esito',
      render: (t) => (
        <span className="block">
          <Badge tone={t.riuscito ? 'green' : 'red'}>{t.riuscito ? 'Riuscito' : 'Fallito'}</Badge>
          {!t.riuscito && t.motivo && <span className="mt-1 block text-[11px] text-ink-muted">{MOTIVI[t.motivo] ?? t.motivo}</span>}
          {t.riuscito && t.motivo === 'google' && <span className="mt-1 block text-[11px] text-ink-muted">con Google</span>}
        </span>
      ),
    },
    {
      key: 'ip',
      header: 'IP e dispositivo',
      render: (t) => (
        <span className="block">
          <span className={cn('block font-mono text-[12px]', dati?.sospetti.some((s) => s.ip === t.ip) ? 'font-bold text-red-500' : 'text-ink')}>{t.ip}</span>
          <span className="block text-[11px] text-ink-subtle">{descriviUserAgent(t.userAgent)}</span>
        </span>
      ),
    },
  ];

  const righe = dati ? (soloFalliti ? dati.tentativi.filter((t) => !t.riuscito) : dati.tentativi) : [];

  return (
    <>
      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}

      {dati && dati.sospetti.length > 0 && (
        <Card padding="md" className="mb-4 border-red-200 bg-red-50">
          <div className="flex items-start gap-3">
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-red-500" aria-hidden />
            <div>
              <p className="text-[13px] font-bold text-ink">IP sospetti nell&apos;ultima ora</p>
              <ul className="mt-1.5 space-y-1 text-[12.5px] text-ink">
                {dati.sospetti.map((s) => (
                  <li key={s.ip}>
                    <span className="font-mono font-semibold">{s.ip}</span> · {s.falliti1h} tentativi falliti
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[12px] text-ink-muted">Il limite di velocità sul login li rallenta già; se insistono, bloccali dal firewall di Cloudflare.</p>
            </div>
          </div>
        </Card>
      )}

      <Card padding="none">
        <div className="flex items-center justify-between gap-3 border-b border-line p-4">
          <CardHeader title="Ultimi 200 tentativi" className="mb-0" />
          <Tabs
            items={[
              { id: 'tutti', label: 'Tutti' },
              { id: 'falliti', label: 'Solo falliti' },
            ]}
            value={soloFalliti ? 'falliti' : 'tutti'}
            onChange={(v) => setSoloFalliti(v === 'falliti')}
          />
        </div>
        {!dati ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Table columns={colonne} rows={righe} empty={<EmptyState icon={ShieldCheck} title="Nessun tentativo" description="I tentativi di accesso compaiono qui dal prossimo login." />} />
        )}
      </Card>
    </>
  );
}

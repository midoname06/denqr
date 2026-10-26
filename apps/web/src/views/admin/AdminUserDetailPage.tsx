'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  KeyRound,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserX,
} from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/EmptyState';
import { Table, type Column } from '@/components/ui/Table';
import {
  deleteAdminUser,
  getAdminUser,
  sendAdminUserEmail,
  updateAdminUser,
  type AdminUserDetail,
} from '@/services/adminService';
import { ApiError, friendlyError } from '@/lib/api';
import { useSession } from '@/hooks/useSession';
import { formatDateTime, formatNumber } from '@/utils/format';

type Qr = AdminUserDetail['ultimiQr'][number];

/** Scheda completa di un account, con le azioni di moderazione. */
export function AdminUserDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const { me } = useSession();
  const [dati, setDati] = useState<AdminUserDetail | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [inCorso, setInCorso] = useState<string | null>(null);
  const [confermaElimina, setConfermaElimina] = useState(false);
  const [orgDaCancellare, setOrgDaCancellare] = useState<
    { id: string; name: string; qr: number; scansioni: number }[] | null
  >(null);

  const carica = useCallback(() => {
    getAdminUser(id)
      .then((res) => {
        setDati(res);
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare l’utente.')));
  }, [id]);

  useEffect(carica, [carica]);

  const seStesso = me?.user.id === id;

  async function azione(nome: string, fn: () => Promise<unknown>, messaggio: string) {
    setInCorso(nome);
    setAvviso(null);
    setErrore(null);
    try {
      await fn();
      setAvviso(messaggio);
      carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Operazione non riuscita.'));
    } finally {
      setInCorso(null);
    }
  }

  async function elimina(force: boolean) {
    setInCorso('elimina');
    setErrore(null);
    try {
      await deleteAdminUser(id, force);
      router.replace('/admin/utenti');
    } catch (err) {
      // Il backend rifiuta senza `force` e allega le organizzazioni a rischio.
      const dettagli =
        err instanceof ApiError && err.details && typeof err.details === 'object'
          ? (err.details as { organizzazioni?: typeof orgDaCancellare })
          : null;
      if (dettagli?.organizzazioni) {
        setOrgDaCancellare(dettagli.organizzazioni);
      } else {
        setErrore(friendlyError(err, 'Eliminazione non riuscita.'));
        setConfermaElimina(false);
      }
    } finally {
      setInCorso(null);
    }
  }

  const colonneQr: Column<Qr>[] = [
    {
      key: 'nome',
      header: 'QR Code',
      render: (q) => (
        <span className="block min-w-0">
          <span className="block truncate text-body font-semibold text-ink">{q.name}</span>
          <span className="block text-label text-ink-muted">
            {q.type} · {q.mode === 'dynamic' ? 'dinamico' : 'statico'}
          </span>
        </span>
      ),
    },
    {
      key: 'stato',
      header: 'Stato',
      render: (q) => (
        <Badge tone={q.status === 'active' ? 'green' : q.status === 'paused' ? 'yellow' : 'neutral'}>
          {q.status}
        </Badge>
      ),
    },
    {
      key: 'scans',
      header: 'Scansioni',
      align: 'right',
      render: (q) => <span className="text-body font-semibold text-ink">{formatNumber(q.scans)}</span>,
    },
    {
      key: 'creato',
      header: 'Creato',
      align: 'right',
      render: (q) => <span className="text-label text-ink-muted">{formatDateTime(q.createdAt)}</span>,
    },
  ];

  if (!dati) {
    return (
      <>
        <ButtonLink to="/admin/utenti" variant="ghost" size="sm" iconLeft={<ArrowLeft size={15} />}>
          Utenti
        </ButtonLink>
        {errore ? (
          <Alert tone="error" className="mt-6">
            {errore}
          </Alert>
        ) : (
          <Skeleton className="mt-6 h-64" />
        )}
      </>
    );
  }

  const u = dati.utente;

  return (
    <>
      <ButtonLink to="/admin/utenti" variant="ghost" size="sm" iconLeft={<ArrowLeft size={15} />}>
        Utenti
      </ButtonLink>

      <div className="mt-4 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-display-app normal-case break-words text-ink">{u.name}</h1>
          <p className="mt-1 text-body break-all text-ink-muted">{u.email}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {u.sospeso && <Badge tone="red">Sospeso</Badge>}
            {u.isAdmin && <Badge tone="dark">Staff</Badge>}
            {u.verificato ? <Badge tone="green">Verificato</Badge> : <Badge tone="yellow">Da verificare</Badge>}
            {u.oauth.map((p) => (
              <Badge key={p} tone="neutral">
                {p}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {avviso && (
        <Alert tone="success" className="mb-5">
          {avviso}
        </Alert>
      )}
      {errore && (
        <Alert tone="error" className="mb-5">
          {errore}
        </Alert>
      )}
      {seStesso && (
        <Alert tone="info" className="mb-5">
          Questo è il tuo account: sospensione, rimozione dei permessi ed eliminazione sono
          disattivate per non chiuderti fuori dal pannello.
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card padding="md">
            <CardHeader title="Dati account" />
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              <Dato etichetta="Iscritto il" valore={formatDateTime(u.createdAt)} />
              <Dato etichetta="Ultimo accesso" valore={u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'mai'} />
              <Dato
                etichetta="Email verificata"
                valore={u.emailVerifiedAt ? formatDateTime(u.emailVerifiedAt) : 'no'}
              />
              <Dato etichetta="Sospeso dal" valore={u.suspendedAt ? formatDateTime(u.suspendedAt) : '—'} />
              <Dato etichetta="Accesso" valore={u.haPassword ? 'password' : u.oauth.join(', ') || '—'} />
              <Dato etichetta="Lingua" valore={u.locale} />
              <Dato etichetta="Sessioni attive" valore={String(u.sessioniAttive)} />
              <Dato etichetta="QR creati da lui" valore={formatNumber(u.qrCreati)} />
            </dl>
          </Card>

          <Card padding="none">
            <div className="px-5 pt-5">
              <CardHeader title="Organizzazioni" />
            </div>
            <ul className="divide-y divide-line">
              {dati.organizzazioni.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-body font-semibold text-ink">{o.name}</p>
                    <p className="mt-0.5 text-label text-ink-muted">
                      {o.proprietario ? 'proprietario' : o.ruolo} · {formatNumber(o.qr)} QR ·{' '}
                      {formatNumber(o.membri)} membri · {formatNumber(o.scansioni)} scansioni
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {o.piano && (
                      <Badge tone={['active', 'trialing'].includes(o.piano.status) ? 'indigo' : 'neutral'}>
                        {o.piano.name}
                      </Badge>
                    )}
                    <Link
                      href={`/admin/organizzazioni?search=${encodeURIComponent(o.name)}`}
                      className="text-label font-semibold text-indigo-500 hover:underline"
                    >
                      Apri
                    </Link>
                  </div>
                </li>
              ))}
              {dati.organizzazioni.length === 0 && (
                <li className="px-5 py-8 text-center text-body text-ink-muted">
                  Nessuna organizzazione.
                </li>
              )}
            </ul>
          </Card>

          <Card padding="none">
            <div className="px-5 pt-5">
              <CardHeader title="Ultimi QR Code" />
            </div>
            <Table
              columns={colonneQr}
              rows={dati.ultimiQr}
              empty={
                <p className="px-5 py-8 text-center text-body text-ink-muted">
                  Nessun QR Code nelle sue organizzazioni.
                </p>
              }
            />
          </Card>

          <Card padding="none">
            <div className="px-5 pt-5">
              <CardHeader title="Attività recente" />
            </div>
            <ul className="divide-y divide-line">
              {dati.attivita.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-3">
                  <span className="font-mono text-label break-all text-ink">{a.action}</span>
                  <span className="text-label text-ink-muted">
                    {a.ip && <span className="mr-2">{a.ip}</span>}
                    {formatDateTime(a.createdAt)}
                  </span>
                </li>
              ))}
              {dati.attivita.length === 0 && (
                <li className="px-5 py-8 text-center text-body text-ink-muted">
                  Nessuna attività registrata.
                </li>
              )}
            </ul>
          </Card>
        </div>

        <div className="space-y-4">
          <Card padding="md">
            <CardHeader title="Azioni" />
            <div className="space-y-2.5">
              <Button
                variant="outline"
                size="md"
                fullWidth
                uppercase={false}
                loading={inCorso === 'verifica'}
                iconLeft={<BadgeCheck size={16} strokeWidth={2.2} />}
                onClick={() =>
                  azione(
                    'verifica',
                    () => updateAdminUser(id, { verificato: !u.verificato }),
                    u.verificato ? 'Verifica email rimossa.' : 'Email segnata come verificata.',
                  )
                }
              >
                {u.verificato ? 'Togli la verifica email' : 'Verifica email a mano'}
              </Button>

              <Button
                variant="outline"
                size="md"
                fullWidth
                uppercase={false}
                loading={inCorso === 'mail-verifica'}
                iconLeft={<Mail size={16} strokeWidth={2.2} />}
                onClick={() =>
                  azione(
                    'mail-verifica',
                    () => sendAdminUserEmail(id, 'verifica'),
                    'Email di conferma inviata.',
                  )
                }
              >
                Rimanda email di conferma
              </Button>

              <Button
                variant="outline"
                size="md"
                fullWidth
                uppercase={false}
                loading={inCorso === 'mail-reset'}
                iconLeft={<KeyRound size={16} strokeWidth={2.2} />}
                onClick={() =>
                  azione(
                    'mail-reset',
                    () => sendAdminUserEmail(id, 'reset-password'),
                    'Email di reimpostazione password inviata.',
                  )
                }
              >
                Invia reset password
              </Button>

              <Button
                variant="outline"
                size="md"
                fullWidth
                uppercase={false}
                disabled={seStesso}
                loading={inCorso === 'staff'}
                iconLeft={
                  u.isAdmin ? <ShieldAlert size={16} strokeWidth={2.2} /> : <ShieldCheck size={16} strokeWidth={2.2} />
                }
                onClick={() =>
                  azione(
                    'staff',
                    () => updateAdminUser(id, { isAdmin: !u.isAdmin }),
                    u.isAdmin ? 'Permessi staff rimossi.' : 'Ora è staff della piattaforma.',
                  )
                }
              >
                {u.isAdmin ? 'Togli i permessi staff' : 'Rendi staff'}
              </Button>
            </div>
          </Card>

          <Card padding="md" className="border-red-100">
            <CardHeader title="Zona pericolosa" subtitle="Azioni difficili o impossibili da annullare." />
            <div className="space-y-2.5">
              <Button
                variant="outline"
                size="md"
                fullWidth
                uppercase={false}
                disabled={seStesso}
                loading={inCorso === 'sospendi'}
                iconLeft={<UserX size={16} strokeWidth={2.2} />}
                className="border-red-100 text-red-500 hover:border-red-500"
                onClick={() =>
                  azione(
                    'sospendi',
                    () => updateAdminUser(id, { sospeso: !u.sospeso }),
                    u.sospeso ? 'Account riattivato.' : 'Account sospeso e sessioni chiuse.',
                  )
                }
              >
                {u.sospeso ? 'Riattiva account' : 'Sospendi account'}
              </Button>

              <Button
                variant="outline"
                size="md"
                fullWidth
                uppercase={false}
                disabled={seStesso}
                iconLeft={<Trash2 size={16} strokeWidth={2.2} />}
                className="border-red-100 text-red-500 hover:border-red-500"
                onClick={() => {
                  setOrgDaCancellare(null);
                  setConfermaElimina(true);
                }}
              >
                Elimina account
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={confermaElimina}
        onClose={() => setConfermaElimina(false)}
        title="Eliminare questo account?"
        description={`${u.name} · ${u.email}`}
        footer={
          <>
            <Button variant="ghost" size="md" uppercase={false} onClick={() => setConfermaElimina(false)}>
              Annulla
            </Button>
            <Button
              variant="dark"
              size="md"
              uppercase={false}
              loading={inCorso === 'elimina'}
              onClick={() => void elimina(orgDaCancellare !== null)}
            >
              {orgDaCancellare ? 'Elimina tutto' : 'Elimina'}
            </Button>
          </>
        }
      >
        {orgDaCancellare ? (
          <>
            <Alert tone="error">
              Questo utente possiede delle organizzazioni. Eliminandolo verranno cancellate anche
              quelle, con tutti i loro QR Code e le statistiche. <b>L’operazione è irreversibile.</b>
            </Alert>
            <ul className="mt-4 space-y-2">
              {orgDaCancellare.map((o) => (
                <li key={o.id} className="rounded-input border border-line bg-canvas px-4 py-3">
                  <p className="text-body font-semibold text-ink">{o.name}</p>
                  <p className="mt-0.5 text-label text-ink-muted">
                    {formatNumber(o.qr)} QR Code · {formatNumber(o.scansioni)} scansioni
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-body leading-relaxed text-ink-muted">
            L’account e i suoi dati personali verranno rimossi definitivamente. Se possiede delle
            organizzazioni te lo diremo prima di procedere.
          </p>
        )}
      </Modal>
    </>
  );
}

function Dato({ etichetta, valore }: { etichetta: string; valore: string }) {
  return (
    <div>
      <dt className="text-label font-bold tracking-[0.06em] text-ink-subtle uppercase">{etichetta}</dt>
      <dd className="mt-0.5 text-body break-words text-ink">{valore}</dd>
    </div>
  );
}

'use client';

import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Archive, ArchiveRestore, ArrowLeft, ArrowRight, ChevronDown, ClipboardList, ExternalLink, FolderOpen, FolderPlus, Inbox, LayoutTemplate, Pencil, Plus, Search } from 'lucide-react';
import { motivoChiusura, type DenqrFormData } from '@qrv/core';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Field';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { QrPreview } from '@/components/qr/QrPreview';
import { FormBuilder } from '@/components/denqr-form/FormBuilder';
import { RisposteModulo } from '@/components/denqr-form/RisposteModulo';
import { useSession } from '@/hooks/useSession';
import { archiveQrCode, getQrCode, listQrCodes, restoreQrCode, riepilogoModuli, spostaQrInCartella, type RiepilogoModulo } from '@/services/qrCodesService';
import { createFolder, listFolders, type ApiFolder } from '@/services/foldersService';
import { MODELLI_MODULO, modelloModulo, type ModelloModulo } from '@/lib/modelliModulo';
import { friendlyError } from '@/lib/api';
import { buildQrPreview } from '@/lib/qrPreview';
import type { GeneratedQr } from '@/services/qrService';
import type { QrCodeRecord } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { moduloTradotto } from '@/lib/esempiTradotti';

/**
 * I DenQr Form dell'organizzazione, in tabella come "Gestisci moduli" di
 * TIGER FORM: totali in alto, schede Correnti / Archiviati, filtro per
 * cartella, ricerca e selezione di più righe con azioni in blocco (sposta in
 * cartella, archivia, ripristina). Archiviare un modulo smette di accettare
 * risposte ma non cancella nulla: le risposte restano e il modulo si ripristina.
 */
export function ModuliListaPage() {
  const tr = useT();
  const { me, refresh } = useSession({ redirect: false });
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [conti, setConti] = useState<Map<string, RiepilogoModulo>>(new Map());
  const [cartelle, setCartelle] = useState<ApiFolder[]>([]);
  const [stato, setStato] = useState<'correnti' | 'archiviati'>('correnti');
  const [cartella, setCartella] = useState<string>('all');
  const [cerca, setCerca] = useState('');
  const [scelti, setScelti] = useState<Set<string>>(new Set());
  const [conferma, setConferma] = useState<'archivia' | null>(null);
  const [occupato, setOccupato] = useState(false);
  const [nuovaCartella, setNuovaCartella] = useState(false);
  const [nomeCartella, setNomeCartella] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const pianoConModulo = (me?.entitlements?.features as { denqr_form?: boolean } | undefined)?.denqr_form === true;
  const quota = me?.entitlements?.quotas?.denqr_form;
  const nomePiano = me?.entitlements?.planName ?? '';

  const carica = useCallback(() => {
    setRows(null);
    listQrCodes({ typeId: 'denqrform', status: stato === 'archiviati' ? 'archived' : 'all', folderId: cartella })
      .then((r) => {
        setRows(r);
        setScelti(new Set());
      })
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare i moduli.')));
  }, [stato, cartella]);

  useEffect(() => carica(), [carica]);
  useEffect(() => {
    riepilogoModuli()
      .then((l) => setConti(new Map(l.map((x) => [x.qrId, x]))))
      .catch(() => undefined);
    listFolders().then(setCartelle).catch(() => undefined);
  }, []);

  const nomeCartellaDi = (id: string | null) => cartelle.find((c) => c.id === id)?.name ?? null;
  const visibili = (rows ?? []).filter((r) => {
    const t = ((r.payload as Partial<DenqrFormData>)?.title || r.name).toLowerCase();
    return t.includes(cerca.trim().toLowerCase());
  });
  const totRisposte = [...conti.values()].reduce((a, x) => a + x.totale, 0);
  const totScansioni = (rows ?? []).reduce((a, r) => a + (r.scans ?? 0), 0);
  const tuttiScelti = visibili.length > 0 && visibili.every((r) => scelti.has(r.id));

  const scegli = (id: string) =>
    setScelti((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const scegliTutti = () => setScelti(tuttiScelti ? new Set() : new Set(visibili.map((r) => r.id)));

  /* Azione su più moduli: se qualcuno fallisce si dice quanti, senza fermare gli altri. */
  const sulleScelte = async (azione: (id: string) => Promise<unknown>, ok: string) => {
    setOccupato(true);
    setError(null);
    setAvviso(null);
    const ids = [...scelti];
    const esiti = await Promise.allSettled(ids.map((id) => azione(id)));
    const falliti = esiti.filter((e) => e.status === 'rejected').length;
    if (falliti) setError(tr("{v1} su {v2} non sono riusciti. Riprova tra poco.", { v1: falliti, v2: ids.length }));
    else setAvviso(ok);
    setOccupato(false);
    setConferma(null);
    carica();
    /* Archiviare o ripristinare cambia quanti moduli del piano sono usati. */
    void refresh?.();
    listFolders().then(setCartelle).catch(() => undefined);
  };

  const creaCartella = async () => {
    const nome = nomeCartella.trim();
    if (!nome) return;
    setOccupato(true);
    try {
      const f = await createFolder({ name: nome });
      setCartelle((l) => [...l, f]);
      setNomeCartella('');
      setNuovaCartella(false);
      setCartella(f.id);
    } catch (e) {
      setError(friendlyError(e, 'Impossibile creare la cartella.'));
    } finally {
      setOccupato(false);
    }
  };

  return (
    <>
      <PageHeader
        title={tr("I miei moduli")}
        description={tr("Le risposte arrivano qui. Ogni modulo ha il suo QR, che non cambia anche se modifichi le domande.")}
        actions={
          <div className="flex items-center gap-5">
            <Totale etichetta={tr("Risposte")} valore={totRisposte} />
            <Totale etichetta={tr("Scansioni dei QR")} valore={totScansioni} />
          </div>
        }
      />

      {error && <Alert tone="error" className="mb-4">{tr(error)}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{tr(avviso)}</Alert>}
      {me && !pianoConModulo && (
        <Alert tone="info" className="mb-4">
          {tr("Puoi creare e provare il tuo modulo; per pubblicarlo e avere il QR serve il piano Starter (1 modulo) o Pro (5 moduli).")}{' '}
          <Link href="/prezzi" className="font-semibold underline">{tr("Vedi i piani")}</Link>
        </Alert>
      )}
      {me && pianoConModulo && quota && quota.limit !== null && (
        <div className={cn('mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card border p-4', quota.exceeded ? 'border-ink-deep bg-yellow-100' : 'border-line bg-surface')}>
          <div className="min-w-0 flex-1">
            <p className="text-body font-semibold text-ink">
              {tr("Moduli pubblicati:")}{' '}{quota.used}{' '}{tr("di")}{' '}{quota.limit}
              <span className="font-normal text-ink-muted">{' '}{tr("· piano")}{' '}{tr(nomePiano)}</span>
            </p>
            <div className="mt-2 h-2 max-w-xs overflow-hidden rounded-pill bg-canvas-soft" aria-hidden>
              <div className="h-full rounded-pill bg-yellow-500" style={{ width: `${Math.min(100, (quota.used / Math.max(1, quota.limit)) * 100)}%` }} />
            </div>
            {quota.exceeded && (
              <p className="mt-2 text-body text-ink-muted">
                {tr("Per pubblicarne un altro archivia un modulo che non ti serve")}{quota.limit < 5 ? tr(" oppure passa a Pro, che ne include 5") : ''}.
              </p>
            )}
          </div>
          {quota.exceeded && quota.limit < 5 && (
            <ButtonLink to="/prezzi" variant="primary" size="sm">{tr("Passa a Pro")}</ButtonLink>
          )}
        </div>
      )}

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <ButtonLink to="/dashboard/moduli/nuovo" variant="primary" size="sm" iconLeft={<Plus size={14} />}>
            {tr("Crea modulo")}
          </ButtonLink>
          <ButtonLink to="/dashboard/moduli/modelli" variant="outline" size="sm" iconLeft={<LayoutTemplate size={14} />}>
            {tr("Scegli un modello")}
          </ButtonLink>

          <div className="ml-auto flex w-full flex-wrap items-center gap-2 lg:w-auto">
            <label className="relative">
              <span className="sr-only">{tr("Cartella")}</span>
              <FolderOpen size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted" aria-hidden />
              <select
                value={cartella}
                onChange={(e) => setCartella(e.target.value)}
                className="h-10 appearance-none rounded-pill border border-line-strong bg-surface pr-8 pl-9 text-body font-semibold text-ink focus:border-ink focus:outline-none"
              >
                <option value="all">{tr("Tutte le cartelle")}</option>
                {cartelle.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-muted" aria-hidden />
            </label>
            <button
              type="button"
              onClick={() => setNuovaCartella(true)}
              aria-label={tr("Nuova cartella")}
              title={tr("Nuova cartella")}
              className="flex size-10 items-center justify-center rounded-pill border border-line-strong text-ink hover:bg-canvas-soft"
            >
              <FolderPlus size={16} />
            </button>
            <div role="tablist" aria-label={tr("Stato dei moduli")} className="inline-flex rounded-pill border border-line bg-canvas-soft p-1">
              {(
                [
                  ['correnti', 'Correnti'],
                  ['archiviati', 'Archiviati'],
                ] as const
              ).map(([v, n]) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={stato === v}
                  onClick={() => {
                    setStato(v);
                    setAvviso(null);
                  }}
                  className={cn('min-h-8 rounded-pill px-3.5 text-body font-semibold transition-colors', stato === v ? 'bg-ink text-white' : 'text-ink hover:bg-surface')}
                >
                  {tr(n)}
                </button>
              ))}
            </div>
            <label className="relative w-full sm:w-52">
              <span className="sr-only">{tr("Cerca un modulo")}</span>
              <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input
                value={cerca}
                onChange={(e) => setCerca(e.target.value)}
                placeholder={tr("Cerca")}
                className="h-10 w-full rounded-pill border border-line-strong bg-surface pr-3 pl-9 text-body text-ink focus:border-ink focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Barra delle azioni in blocco: compare con almeno una riga scelta. */}
        {scelti.size > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-line bg-yellow-100 px-4 py-3">
            <p className="mr-1 text-body font-semibold text-ink-deep">
              {scelti.size} {scelti.size === 1 ? tr("selezionato") : tr("selezionati")}
            </p>
            <label className="relative">
              <span className="sr-only">{tr("Sposta in una cartella")}</span>
              <select
                value=""
                disabled={occupato}
                onChange={(e) => {
                  const v = e.target.value;
                  if (!v) return;
                  const cartellaId = v === '__nessuna' ? null : v;
                  void sulleScelte((id) => spostaQrInCartella(id, cartellaId), cartellaId ? tr("Spostati nella cartella “{v1}”.", { v1: nomeCartellaDi(cartellaId) ?? "" }) : 'Tolti dalla cartella.');
                }}
                className="h-9 appearance-none rounded-pill border border-ink-deep/30 bg-surface pr-8 pl-3.5 text-body font-semibold text-ink focus:border-ink focus:outline-none"
              >
                <option value="">{tr("Sposta in cartella…")}</option>
                {cartelle.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
                <option value="__nessuna">{tr("Nessuna cartella")}</option>
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-muted" aria-hidden />
            </label>
            {stato === 'correnti' ? (
              <Button variant="dark" size="sm" iconLeft={<Archive size={14} />} disabled={occupato} onClick={() => setConferma('archivia')}>
                {tr("Archivia")}
              </Button>
            ) : (
              <Button variant="dark" size="sm" iconLeft={<ArchiveRestore size={14} />} loading={occupato} onClick={() => void sulleScelte(restoreQrCode, 'Moduli ripristinati: tornano ad accettare risposte.')}>
                {tr("Ripristina")}
              </Button>
            )}
            <button type="button" onClick={() => setScelti(new Set())} className="ml-auto h-9 rounded-pill px-3 text-body font-semibold text-ink-deep hover:bg-surface">
              {tr("Annulla selezione")}
            </button>
          </div>
        )}

        {!rows ? (
          <div className="space-y-2 p-4">
            <Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" />
          </div>
        ) : rows.length === 0 ? (
          stato === 'archiviati' ? (
            <EmptyState icon={Archive} title={tr("Nessun modulo archiviato")} description={tr("I moduli che archivi compaiono qui: smettono di accettare risposte, ma restano e si ripristinano quando vuoi.")} className="py-14" />
          ) : (
            <EmptyState
              icon={ClipboardList}
              title={cartella === 'all' ? tr("Nessun modulo ancora") : tr("Questa cartella è vuota")}
              description={tr("Parti da un modello pronto o da un modulo vuoto: stampalo come QR e ricevi le risposte qui, pronte da scaricare in CSV.")}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <ButtonLink to="/dashboard/moduli/modelli" variant="primary" iconLeft={<LayoutTemplate size={14} />}>{tr("Scegli un modello")}</ButtonLink>
                  <ButtonLink to="/dashboard/moduli/nuovo?modello=vuoto" variant="outline" iconLeft={<Plus size={14} />}>{tr("Modulo vuoto")}</ButtonLink>
                </div>
              }
              className="py-14"
            />
          )
        ) : (
          <>
          {/* Telefono: una card per modulo, con le azioni sempre a vista (la tabella qui sotto sfora lo schermo). */}
          <ul className="divide-y divide-line md:hidden">
            {visibili.map((r) => {
              const p = (r.payload ?? {}) as Partial<DenqrFormData>;
              const c = conti.get(r.id);
              const cart = nomeCartellaDi(r.folderId);
              return (
                <li key={r.id} className={cn('p-4', scelti.has(r.id) && 'bg-yellow-100/60')}>
                  <div className="flex items-start gap-3">
                    <input type="checkbox" checked={scelti.has(r.id)} onChange={() => scegli(r.id)} aria-label={tr("Seleziona {v1}", { v1: p.title || r.name })} className="mt-1 size-5 shrink-0 cursor-pointer accent-[#163300]" />
                    <div className="min-w-0 flex-1">
                      <p className="text-body font-semibold break-words text-ink">{p.title || r.name}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <StatoModulo status={r.status} dati={p} archiviato={stato === 'archiviati'} />
                        {cart && (
                          <span className="inline-flex items-center gap-1 rounded-pill bg-canvas-soft px-2 py-0.5 text-label font-semibold text-ink-muted">
                            <FolderOpen size={12} aria-hidden /> {cart}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-label text-ink-muted">{tr("Creato il")}{' '}{formatDate(r.createdAt)}{' '}{tr("· modificato il")}{' '}{formatDate(r.updatedAt)}</p>
                    </div>
                    <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={56} showBrackets={false} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2 pl-8">
                    <div className="rounded-input bg-canvas-soft px-3 py-2">
                      <dt className="text-label text-ink-muted">{tr("Risposte")}</dt>
                      <dd className="font-display-wise text-[24px] leading-none tabular-nums text-ink">{formatNumber(c?.totale ?? 0)}</dd>
                    </div>
                    <div className="rounded-input bg-canvas-soft px-3 py-2">
                      <dt className="text-label text-ink-muted">{tr("Scansioni")}</dt>
                      <dd className="font-display-wise text-[24px] leading-none tabular-nums text-ink">{formatNumber(r.scans)}</dd>
                    </div>
                  </dl>
                  <div className="mt-3 flex flex-wrap gap-2 pl-8">
                    {stato === 'correnti' && (
                      <ButtonLink to={`/dashboard/moduli/${r.id}`} variant="dark" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={13} />}>
                        {tr("Modifica")}
                      </ButtonLink>
                    )}
                    <ButtonLink to={`/dashboard/moduli/${r.id}?scheda=risposte`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Inbox size={13} />}>
                      {tr("Risposte")}{c?.nonLette ? tr(" · {v1} nuove", { v1: c.nonLette }) : ''}
                    </ButtonLink>
                    {r.shortUrl && stato === 'correnti' && (
                      <a href={r.shortUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1 rounded-input border border-line px-3 text-label font-semibold text-ink-deep hover:bg-yellow-100">
                        <ExternalLink size={13} aria-hidden />{' '}{tr("Apri")}
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-line text-label text-ink-muted">
                  <th scope="col" className="w-12 px-4 py-3">
                    <input type="checkbox" checked={tuttiScelti} onChange={scegliTutti} aria-label={tr("Seleziona tutti")} className="size-4.5 cursor-pointer accent-[#163300]" />
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">{tr("Modulo")}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{tr("Azioni")}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{tr("Creato il")}</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">{tr("Risposte")}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{tr("QR Code")}</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">{tr("Scansioni")}</th>
                </tr>
              </thead>
              <tbody>
                {visibili.map((r) => {
                  const p = (r.payload ?? {}) as Partial<DenqrFormData>;
                  const c = conti.get(r.id);
                  const cart = nomeCartellaDi(r.folderId);
                  return (
                    <tr key={r.id} className={cn('border-b border-line last:border-0 hover:bg-canvas-soft/50', scelti.has(r.id) && 'bg-yellow-100/60')}>
                      <td className="px-4 py-3">
                        <input type="checkbox" checked={scelti.has(r.id)} onChange={() => scegli(r.id)} aria-label={tr("Seleziona {v1}", { v1: p.title || r.name })} className="size-4.5 cursor-pointer accent-[#163300]" />
                      </td>
                      <td className="px-4 py-3">
                        <p className="max-w-[260px] truncate text-body font-semibold text-ink">{p.title || r.name}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <StatoModulo status={r.status} dati={p} archiviato={stato === 'archiviati'} />
                          {cart && (
                            <span className="inline-flex items-center gap-1 rounded-pill bg-canvas-soft px-2 py-0.5 text-label font-semibold text-ink-muted">
                              <FolderOpen size={12} aria-hidden /> {cart}
                            </span>
                          )}
                          <span className="text-label text-ink-muted">{tr("Modificato il")}{' '}{formatDate(r.updatedAt)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1.5">
                          {stato === 'correnti' && (
                            <ButtonLink to={`/dashboard/moduli/${r.id}`} variant="dark" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={13} />}>
                              {tr("Modifica")}
                            </ButtonLink>
                          )}
                          <ButtonLink to={`/dashboard/moduli/${r.id}?scheda=risposte`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Inbox size={13} />}>
                            {tr("Risposte")}{c?.nonLette ? tr(" · {v1} nuove", { v1: c.nonLette }) : ''}
                          </ButtonLink>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-body text-ink">{formatDate(r.createdAt)}</td>
                      <td className="px-4 py-3 text-right font-display-wise text-[24px] tabular-nums text-ink">{formatNumber(c?.totale ?? 0)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={52} showBrackets={false} />
                          {r.shortUrl && stato === 'correnti' && (
                            <a href={r.shortUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1 rounded-pill px-2 text-label font-semibold text-ink-deep hover:bg-yellow-100">
                              <ExternalLink size={13} aria-hidden />{' '}{tr("Apri")}
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-body-lg font-semibold tabular-nums text-ink">{formatNumber(r.scans)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {visibili.length === 0 && <p className="p-6 text-center text-body text-ink-muted">{tr("Nessun modulo corrisponde a “")}{tr(cerca)}”.</p>}
          </>
        )}
      </Card>

      <Modal
        open={conferma === 'archivia'}
        onClose={() => setConferma(null)}
        title={tr("Archiviare {v1} {v2}?", { v1: scelti.size, v2: scelti.size === 1 ? tr('modulo') : tr('moduli') })}
        description={tr("Smettono di accettare risposte e chi inquadra il QR non li trova più. Le risposte già arrivate restano, e puoi ripristinarli dalla scheda Archiviati.")}
        size="sm"
      >
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setConferma(null)}>{tr("Annulla")}</Button>
          <Button variant="dark" loading={occupato} onClick={() => void sulleScelte(archiveQrCode, 'Moduli archiviati. Li trovi nella scheda Archiviati.')}>
            {tr("Archivia")}
          </Button>
        </div>
      </Modal>

      <Modal open={nuovaCartella} onClose={() => setNuovaCartella(false)} title={tr("Nuova cartella")} description={tr("Per tenere in ordine i moduli di un evento, di un cliente o di un progetto.")} size="sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void creaCartella();
          }}
        >
          <Input label={tr("Nome della cartella")} value={nomeCartella} onChange={(e) => setNomeCartella(e.target.value)} maxLength={60} autoFocus />
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setNuovaCartella(false)}>{tr("Annulla")}</Button>
            <Button variant="primary" type="submit" loading={occupato} disabled={!nomeCartella.trim()}>{tr("Crea cartella")}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

/**
 * Stato di un modulo nella lista: archiviato, chiuso (data di scadenza
 * superata: il QR mostra il messaggio di chiusura), in pausa, scaduto per il
 * piano, oppure online, con la data di chiusura se è già programmata.
 */
function StatoModulo({ status, dati, archiviato }: { status: string; dati: Partial<DenqrFormData>; archiviato: boolean }) {
  const tr = useT();
  if (archiviato) return <Badge tone="neutral">{tr("Archiviato")}</Badge>;
  if (status === 'paused') return <Badge tone="yellow">{tr("In pausa")}</Badge>;
  if (status === 'expired') return <Badge tone="red">{tr("Scaduto")}</Badge>;
  const motivo = motivoChiusura(dati);
  if (motivo === 'manuale') return <Badge tone="red">{tr("Chiuso")}</Badge>;
  if (motivo === 'scadenza') return <Badge tone="yellow">{tr("Scaduto")}</Badge>;
  return (
    <>
      <Badge tone="green">{tr("Online")}</Badge>
      {dati.closesAt && (
        <span className="text-label text-ink-muted">{tr("chiude il {v1}", { v1: formatDate(dati.closesAt) })}</span>
      )}
    </>
  );
}

function Totale({ etichetta, valore }: { etichetta: string; valore: number }) {
  const tr = useT();
  return (
    <div className="text-right">
      <p className="text-label text-ink-muted">{tr(etichetta)}</p>
      <p className="font-display-wise text-[28px] leading-none tabular-nums text-ink-deep">{formatNumber(valore)}</p>
    </div>
  );
}

/** Galleria dei modelli pronti: si sceglie un modello e si apre nell'editor, già compilato. */
export function ModuliModelliPage() {
  const tr = useT();
  return (
    <>
      <PageHeader
        title={tr("Modelli di moduli")}
        description={tr("Parti da un modulo già scritto: lo trovi nell'editor, pronto da cambiare con le tue domande, i tuoi colori e il tuo logo.")}
        actions={
          <ButtonLink to="/dashboard/moduli" variant="outline" size="sm" iconLeft={<ArrowLeft size={14} />}>
            {tr("I miei moduli")}
          </ButtonLink>
        }
      />
      <GalleriaModelli />
    </>
  );
}

/**
 * Le schede dei modelli, con in testa "Parti da zero". Senza `onScegli` ogni
 * scheda è un link all'editor; con `onScegli` (pagina "Nuovo modulo") la
 * scelta resta sulla stessa pagina e apre subito l'editor.
 */
function GalleriaModelli({ onScegli }: { onScegli?: (id: string) => void }) {
  const tr = useT();
  const categorie = ['Tutti', ...new Set(MODELLI_MODULO.map((m) => m.categoria))];
  const [cat, setCat] = useState('Tutti');
  const lista = MODELLI_MODULO.filter((m) => cat === 'Tutti' || m.categoria === cat);
  const scegli = (id: string, etichetta: string, variante: 'primary' | 'outline', icona: ReactNode) =>
    onScegli ? (
      <Button variant={variante} size="sm" iconRight={icona} onClick={() => onScegli(id)}>
        {etichetta}
      </Button>
    ) : (
      <ButtonLink to={`/dashboard/moduli/nuovo?modello=${id}`} variant={variante} size="sm" iconRight={icona}>
        {etichetta}
      </ButtonLink>
    );
  return (
    <>
      <div role="tablist" aria-label={tr("Categorie")} className="mb-5 flex flex-wrap gap-2">
        {categorie.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={cn('min-h-10 rounded-pill px-4 text-body font-semibold transition-colors', cat === c ? 'bg-ink text-white' : 'bg-surface text-ink ring-1 ring-line hover:bg-canvas-soft')}
          >
            {tr(c)}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* Prima scheda: il modulo vuoto, per chi vuole scrivere tutto da sé. */}
        <li>
          <div className="flex h-full flex-col rounded-card border-2 border-dashed border-line-strong bg-surface p-5 md:p-6">
            <div className="mb-4 flex aspect-[16/7] items-center justify-center rounded-[18px] bg-canvas-soft">
              <span className="flex size-14 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                <Plus size={26} strokeWidth={2.5} />
              </span>
            </div>
            <Badge tone="neutral" className="self-start">{tr("Da zero")}</Badge>
            <h3 className="mt-3 text-body-lg font-semibold text-ink">{tr("Parti da zero")}</h3>
            <p className="mt-1 text-body text-ink-muted">
              {tr("Un modulo vuoto: aggiungi tu le domande, scegli colori e logo. Ci vogliono pochi minuti.")}
            </p>
            <div className="mt-auto flex items-center justify-end gap-3 pt-5">
              {scegli('vuoto', tr("Crea modulo vuoto"), 'outline', <ArrowRight size={14} />)}
            </div>
          </div>
        </li>
        {lista.map((m) => {
          const domande = m.dati.fields.filter((f) => f.kind !== 'sezione');
          return (
            <li key={m.id}>
              <Card padding="md" className="flex h-full flex-col">
                <div
                  className="relative mb-4 flex aspect-[16/7] items-end overflow-hidden rounded-[18px]"
                  style={{ backgroundColor: m.dati.headerColor || m.dati.accent || '#163300', backgroundImage: m.dati.headerImage ? `url("${m.dati.headerImage}")` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
                >
                  <span className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(14,15,12,0.05) 30%, rgba(14,15,12,0.55))' }} aria-hidden />
                  <span className="relative m-3 rounded-pill px-3 py-1 text-label font-semibold" style={{ backgroundColor: m.dati.accent, color: '#FFFFFF' }}>{m.dati.submitLabel || tr("Invia")}</span>
                </div>
                <Badge tone="neutral" className="self-start">{m.categoria}</Badge>
                <h3 className="mt-3 text-body-lg font-semibold text-ink">{tr(m.nome)}</h3>
                <p className="mt-1 text-body text-ink-muted">{tr(m.descrizione)}</p>
                <ul className="mt-4 space-y-1.5 rounded-input bg-canvas-soft p-3">
                  {domande.slice(0, 4).map((f) => (
                    <li key={f.id} className="flex items-center gap-2 text-label text-ink">
                      <span className="size-1.5 shrink-0 rounded-pill bg-ink-deep" aria-hidden />
                      <span className="truncate">{tr(f.label)}</span>
                    </li>
                  ))}
                  {domande.length > 4 && <li className="text-label text-ink-muted">{tr("e altre")}{' '}{domande.length - 4}</li>}
                </ul>
                <div className="mt-5 flex items-center justify-between gap-3 pt-1">
                  <span className="text-label text-ink-muted">{domande.length}{' '}{tr("domande")}</span>
                  {scegli(m.id, tr("Usa questo modello"), 'primary', <ArrowRight size={14} />)}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/**
 * Intestazione compatta dell'editor del modulo: una riga sola, il titolo non va
 * mai a capo né spinge i pulsanti fuori (un nome lungo si accorcia con "…").
 * Il grande titolo delle altre pagine qui toglieva spazio all'editor.
 */
function BarraEditor({ titolo, dettaglio, actions }: { titolo: string; dettaglio?: string | null; actions: ReactNode }) {
  const tr = useT();
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card border border-line bg-surface px-5 py-3">
      <div className="flex min-w-0 flex-1 basis-64 items-center gap-3">
        <h1 className="shrink-0 text-[20px] leading-tight font-extrabold tracking-[-0.01em] text-ink">{tr(titolo)}</h1>
        {dettaglio && (
          <>
            <span className="h-6 w-px shrink-0 bg-line-strong" aria-hidden />
            <span className="min-w-0 truncate text-body-lg font-semibold text-ink-muted" title={tr(dettaglio)}>
              {tr(dettaglio)}
            </span>
          </>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{tr(actions)}</div>}
    </div>
  );
}

/**
 * Nuovo DenQr Form. Senza `?modello=` mostra prima la galleria (modelli pronti
 * e "Parti da zero"); con `?modello=<id>` o `?modello=vuoto` apre l'editor.
 * La scelta aggiorna l'indirizzo, così Indietro torna alla galleria.
 */
export function ModuloNuovoPage() {
  const tr = useT();
  const lingua = useLingua();
  // undefined = non ancora letto; 'scelta' = galleria; null = modulo vuoto.
  const [modello, setModello] = useState<ModelloModulo | null | 'scelta' | undefined>(undefined);
  useEffect(() => {
    const leggi = () => {
      const id = new URLSearchParams(window.location.search).get('modello');
      setModello(id ? modelloModulo(id) : 'scelta');
    };
    leggi();
    window.addEventListener('popstate', leggi);
    return () => window.removeEventListener('popstate', leggi);
  }, []);
  const vai = (id: string | null) => {
    window.history.pushState(null, '', id ? `?modello=${encodeURIComponent(id)}` : window.location.pathname);
    setModello(id ? modelloModulo(id) : 'scelta');
    window.scrollTo({ top: 0 });
  };

  if (modello === 'scelta') {
    return (
      <>
        <BarraEditor
          titolo={tr("Nuovo modulo")}
          dettaglio={tr("Scegli un modello o parti da zero")}
          actions={null}
        />
        <GalleriaModelli onScegli={vai} />
      </>
    );
  }
  return (
    <>
      <BarraEditor
        titolo={tr("Nuovo modulo")}
        dettaglio={modello?.nome ?? (modello === null ? tr("Modulo vuoto") : undefined)}
        actions={
          <Button variant="outline" size="sm" iconLeft={<LayoutTemplate size={14} />} onClick={() => vai(null)}>
            {tr("Modelli")}
          </Button>
        }
      />
      {modello === undefined ? <Skeleton className="h-[620px] w-full" /> : <FormBuilder key={`${modello?.id ?? 'vuoto'}-${lingua}`} datiSalvati={modello ? moduloTradotto(modello.dati, tr, lingua) : undefined} daModello={Boolean(modello)} />}
    </>
  );
}

/** Un DenQr Form già pubblicato: modifica (salva sul QR stampato) e risposte. */
export function ModuloModificaPage({ id }: { id: string }) {
  const tr = useT();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [scheda, setScheda] = useState<'risposte' | 'modifica'>('modifica');
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('scheda') === 'risposte') setScheda('risposte');
  }, []);

  useEffect(() => {
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'denqrform') throw new Error('Questo QR non è un DenQr Form');
        setQr(r);
      })
      .catch((err) => setErrore(friendlyError(err, 'Modulo non trovato.')));
  }, [id]);

  const salvato: GeneratedQr | undefined = useMemo(() => {
    if (!qr) return undefined;
    const anteprima = buildQrPreview(qr);
    if (!anteprima) return undefined;
    return {
      id: qr.id,
      persisted: true,
      typeId: 'denqrform',
      name: qr.name,
      content: anteprima.content,
      matrix: anteprima.matrix,
      design: qr.design,
      mode: 'dynamic',
      shortUrl: qr.shortUrl,
    };
  }, [qr]);

  const titolo = (qr?.payload as { title?: string } | undefined)?.title;

  return (
    <>
      <BarraEditor
        titolo={tr("Modulo")}
        dettaglio={titolo}
        actions={
          <>
            {qr?.shortUrl && (
              <ButtonLink href={qr.shortUrl} variant="outline" size="sm" iconLeft={<ExternalLink size={14} />} target="_blank" rel="noopener noreferrer">
                {tr("Apri il modulo")}
              </ButtonLink>
            )}
          </>
        }
      />
      {errore ? (
        <Alert tone="error">
          {tr(errore)}{' '}
          <Link href="/dashboard/moduli" className="font-semibold underline">{tr("Torna ai moduli")}</Link>
        </Alert>
      ) : !qr ? (
        <Skeleton className="h-[620px] w-full" />
      ) : (
        <>
          <div role="tablist" aria-label={tr("Sezioni del modulo")} className="mb-6 inline-flex rounded-pill border border-line bg-surface p-1">
            {(['risposte', 'modifica'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={scheda === s}
                onClick={() => setScheda(s)}
                className={cn('min-h-10 rounded-pill px-5 text-body font-semibold transition-colors', scheda === s ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}
              >
                {s === 'risposte' ? tr("Risposte") : tr("Modifica modulo")}
              </button>
            ))}
          </div>
          {scheda === 'risposte' && <RisposteModulo qrId={qr.id} />}
          {/* L'editor resta montato (solo nascosto): passando alle risposte le modifiche non salvate non si perdono. */}
          <div className={cn(scheda !== 'modifica' && 'hidden')}>
            <FormBuilder qrId={qr.id} datiSalvati={qr.payload as Partial<DenqrFormData>} qrSalvato={salvato} slugSalvato={qr.pageSlug ?? null} />
          </div>
        </>
      )}
    </>
  );
}

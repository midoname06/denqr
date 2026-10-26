'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Eye, MousePointerClick, Percent, ScanLine, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/EmptyState';
import { LineChart } from '@/components/ui/Chart';
import { statistichePagina, type StatistichePagina as Dati } from '@/services/qrCodesService';
import { friendlyError } from '@/lib/api';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/* `always`: in italiano Intl non separa le migliaia sotto 10.000 (1284), qui vogliamo 1.284. */
const numero = new Intl.NumberFormat('it-IT', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);
const percento = new Intl.NumberFormat('it-IT', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const giorno = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short' });
/* Il database geografico dà i nomi in inglese ("Italy"): dal codice si ricava quello italiano. */
const nomiPaesi = new Intl.DisplayNames(['it'], { type: 'region' });
const nomePaese = (codice: string | null, nome: string) => {
  try {
    return codice ? (nomiPaesi.of(codice.toUpperCase()) ?? nome) : nome;
  } catch {
    return nome;
  }
};

const PERIODI = [7, 30, 90] as const;
const METRICHE = [
  { id: 'scans', label: 'Scansioni' },
  { id: 'views', label: 'Visualizzazioni' },
  { id: 'clicks', label: 'Click' },
] as const;
type Metrica = (typeof METRICHE)[number]['id'];

const DISPOSITIVO: Record<string, string> = { mobile: 'Telefono', tablet: 'Tablet', desktop: 'Computer', altro: 'Altro' };

/**
 * Statistiche di una DenQr Page: quattro numeri, l'andamento nel tempo, i
 * link più cliccati, dispositivi e paesi. Volutamente essenziale.
 */
export function StatistichePagina({ qrId }: { qrId: string }) {
  const tr = useT();
  const [days, setDays] = useState<(typeof PERIODI)[number]>(30);
  const [metrica, setMetrica] = useState<Metrica>('scans');
  const [dati, setDati] = useState<Dati | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    let annullato = false;
    setDati(null);
    setErrore(null);
    statistichePagina(qrId, days)
      .then((d) => !annullato && setDati(d))
      .catch((e) => !annullato && setErrore(friendlyError(e, 'Statistiche non disponibili.')));
    return () => {
      annullato = true;
    };
  }, [qrId, days]);

  if (errore) return <Alert tone="error">{tr(errore)}</Alert>;

  const t = dati?.totals;
  const vuoto = t && t.views + t.scans + t.clicks === 0;
  const primo = dati?.links[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body text-ink-muted">
          {dati && dati.days < days ? tr("Il tuo piano conserva gli ultimi {v1} giorni.", { v1: dati.days }) : tr("Dati aggiornati in tempo reale.")}
        </p>
        <div role="radiogroup" aria-label={tr("Periodo")} className="inline-flex rounded-pill border border-line bg-surface p-1">
          {PERIODI.map((p) => (
            <button key={p} type="button" role="radio" aria-checked={days === p} onClick={() => setDays(p)}
              className={cn('min-h-9 rounded-pill px-4 text-label font-semibold transition-colors', days === p ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}>
              {tr(p)}{' '}{tr("giorni")}
            </button>
          ))}
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Numero icona={Eye} etichetta={tr("Visualizzazioni pagina")} valore={t ? numero.format(t.views) : null}
          nota={t && t.viewsFromLink > 0 ? tr("{v1} dal link", { v1: numero.format(t.viewsFromLink) }) : undefined} />
        <Numero icona={ScanLine} etichetta={tr("Scansioni QR")} valore={t ? numero.format(t.scans) : null} />
        <Numero icona={MousePointerClick} etichetta={tr("Click sui link")} valore={t ? numero.format(t.clicks) : null} />
        <Numero icona={Percent} etichetta={tr("CTR")} valore={t ? percento.format(t.ctr) : null} nota={tr("visitatori che toccano un link")} evidenza />
      </ul>

      {vuoto && (
        <Card padding="md" className="text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-pill bg-yellow-100 text-ink-deep"><BarChart3 size={22} /></span>
          <p className="mt-3 text-body-lg font-bold text-ink">{tr("Ancora nessuna visita in questo periodo")}</p>
          <p className="mx-auto mt-1 max-w-[46ch] text-body text-ink-muted">{tr("Stampa il QR o condividi il link della pagina: visite, scansioni e click compariranno qui.")}</p>
        </Card>
      )}

      {!vuoto && (
        <>
          <Card padding="none" className="p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-body-lg font-bold text-ink">{tr("Nel tempo")}</h3>
              <div role="radiogroup" aria-label={tr("Dato del grafico")} className="inline-flex max-w-full rounded-pill border border-line bg-canvas-soft p-1">
                {METRICHE.map((m) => (
                  <button key={m.id} type="button" role="radio" aria-checked={metrica === m.id} onClick={() => setMetrica(m.id)}
                    className={cn('min-h-8 rounded-pill px-2.5 text-label sm:px-3 font-semibold transition-colors', metrica === m.id ? 'bg-ink text-white' : 'text-ink hover:bg-surface')}>
                    {tr(m.label)}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              {dati && dati.series.every((x) => x[metrica] === 0) ? (
                <p className="flex h-[200px] items-center justify-center rounded-[16px] bg-canvas-soft text-body text-ink-muted">
                  {tr("Nessun dato per")}{' '}{METRICHE.find((m) => m.id === metrica)?.label.toLowerCase()}{' '}{tr("in questo periodo.")}
                </p>
              ) : dati ? (
                <LineChart
                  tone="light"
                  height={200}
                  data={dati.series.map((s) => ({ label: giorno.format(new Date(`${s.day}T12:00:00`)), value: s[metrica] }))}
                />
              ) : (
                <Skeleton className="h-[200px] w-full" />
              )}
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.3fr_1fr]">
            <Card padding="none" className="p-5 md:p-6">
              <h3 className="text-body-lg font-bold text-ink">{tr("Link più cliccati")}</h3>
              {primo && (
                <div className="mt-4 flex items-center gap-3 rounded-[18px] bg-ink-deep p-4 text-white">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink"><Trophy size={18} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-label text-white/70">{tr("Il più cliccato")}</span>
                    <span className="block truncate text-body-lg font-bold">{tr(primo.label)}</span>
                  </span>
                  <span className="text-body-lg font-bold">{numero.format(primo.clicks)}</span>
                </div>
              )}
              {dati ? (
                dati.links.length === 0 ? (
                  <p className="mt-4 text-body text-ink-muted">{tr("Nessun click ancora.")}</p>
                ) : (
                  <Barre righe={dati.links.map((l) => ({ chiave: l.id ?? l.label, nome: l.label, valore: l.clicks }))} />
                )
              ) : (
                <Skeleton className="mt-4 h-32 w-full" />
              )}
            </Card>

            <div className="space-y-5">
              <Card padding="none" className="p-5 md:p-6">
                <h3 className="text-body-lg font-bold text-ink">{tr("Dispositivo")}</h3>
                {dati ? (
                  <Barre righe={dati.devices.map((d) => ({ chiave: d.device, nome: DISPOSITIVO[d.device] ?? d.device, valore: d.count }))} vuoto="Nessuna visita ancora." />
                ) : (
                  <Skeleton className="mt-4 h-20 w-full" />
                )}
              </Card>
              <Card padding="none" className="p-5 md:p-6">
                <h3 className="text-body-lg font-bold text-ink">{tr("Paese")}</h3>
                {dati ? (
                  <Barre righe={dati.countries.map((c) => ({ chiave: c.country ?? c.name, nome: nomePaese(c.country, c.name), valore: c.count }))} vuoto="Nessuna visita ancora." />
                ) : (
                  <Skeleton className="mt-4 h-20 w-full" />
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Numero({ icona: Icona, etichetta, valore, nota, evidenza }: {
  icona: LucideIcon; etichetta: string; valore: string | null; nota?: string; evidenza?: boolean;
}) {
  const tr = useT();
  return (
    <li className={cn('rounded-[20px] border p-4 md:p-5', evidenza ? 'border-ink-deep bg-ink-deep text-white' : 'border-line bg-surface')}>
      <span className={cn('flex size-9 items-center justify-center rounded-pill', evidenza ? 'bg-yellow-500 text-ink' : 'bg-yellow-100 text-ink-deep')}>
        <Icona size={17} aria-hidden />
      </span>
      {valore === null ? (
        <Skeleton className="mt-4 h-9 w-24" />
      ) : (
        <p className="mt-4 font-display-wise text-[34px] leading-none tabular-nums">{tr(valore)}</p>
      )}
      <p className={cn('mt-2 text-label font-semibold', evidenza ? 'text-white/80' : 'text-ink-muted')}>{tr(etichetta)}</p>
      {nota && <p className={cn('text-label', evidenza ? 'text-white/60' : 'text-ink-muted')}>{tr(nota)}</p>}
    </li>
  );
}

function Barre({ righe, vuoto }: { righe: { chiave: string; nome: string; valore: number }[]; vuoto?: string }) {
  const tr = useT();
  if (righe.length === 0) return <p className="mt-4 text-body text-ink-muted">{tr(vuoto)}</p>;
  const max = Math.max(...righe.map((r) => r.valore), 1);
  const totale = righe.reduce((a, r) => a + r.valore, 0) || 1;
  return (
    <ul className="mt-4 space-y-3">
      {righe.map((r) => (
        <li key={r.chiave}>
          <div className="flex items-baseline justify-between gap-3 text-body">
            <span className="min-w-0 truncate font-semibold text-ink">{r.nome}</span>
            <span className="shrink-0 tabular-nums text-ink-muted">
              {numero.format(r.valore)} <span className="text-label">· {Math.round((r.valore / totale) * 100)}%</span>
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-pill bg-canvas-soft">
            <div className="h-full rounded-pill bg-yellow-500 transition-[width] duration-500" style={{ width: `${(r.valore / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

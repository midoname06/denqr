'use client';

import { useId, useMemo, useState } from 'react';
import { Download, Lock, Printer } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { QrPreview } from '@/components/qr/QrPreview';
import type { QrDesign } from '@/types/qr';
import type { DownloadFormat } from '@/services/qrService';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/** Le dimensioni proposte, con l'uso tipico: chi scarica sa cosa scegliere. */
const TAGLIE = [
  { px: 256, uso: 'Email e chat' },
  { px: 512, uso: 'Sito web e social' },
  { px: 1024, uso: 'Biglietti e volantini' },
  { px: 2048, uso: 'Poster e menu' },
  { px: 4096, uso: 'Insegne e vetrine' },
] as const;

const FORMATI: { id: DownloadFormat; nome: string; descrizione: string; vettoriale: boolean }[] = [
  { id: 'png', nome: 'PNG', descrizione: 'Immagine: sito, social, documenti', vettoriale: false },
  { id: 'svg', nome: 'SVG', descrizione: 'Vettoriale: nitido a ogni dimensione', vettoriale: true },
  { id: 'pdf', nome: 'PDF', descrizione: 'Pronto da stampare, pagina A4', vettoriale: true },
  { id: 'eps', nome: 'EPS', descrizione: 'Per tipografie e Illustrator', vettoriale: true },
];

/** Lato in centimetri a 300 dpi: la risoluzione di stampa standard. */
function cmAStampa(px: number): string {
  return ((px / 300) * 2.54).toFixed(1).replace('.', ',');
}

/**
 * Dialogo di download: formato + dimensione, con l'uso spiegato.
 *
 * Il formato è la scelta che conta davvero: PNG per lo schermo, SVG/PDF per
 * la stampa. La dimensione ha senso solo per il PNG (i vettoriali non hanno
 * pixel): sotto il cursore c'è a cosa serve ogni taglia e quanti centimetri
 * fa in stampa, così non serve sapere cos'è un dpi.
 *
 * I formati non inclusi nel piano restano visibili con il lucchetto: chi
 * clicca vede perché non ce l'ha, invece di non sapere che esiste.
 */
export function DownloadDialog({
  open,
  onClose,
  onDownload,
  onFormatoBloccato,
  formatiDisponibili,
  nome,
  contenuto,
  design,
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onDownload: (format: DownloadFormat, size: number) => void | Promise<void>;
  /** Chiamato quando si sceglie un formato non incluso nel piano. */
  onFormatoBloccato?: (format: DownloadFormat) => void;
  /** Formati che l'account può scaricare (dal piano); ospite: png e svg. */
  formatiDisponibili: DownloadFormat[];
  nome: string;
  /** Contenuto reale del codice: l’anteprima lo ricostruisce con il livello di correzione giusto. */
  contenuto?: string;
  design?: QrDesign;
  loading?: boolean;
}) {
  const tr = useT();
  const [formato, setFormato] = useState<DownloadFormat>('png');
  const [taglia, setTaglia] = useState(2); // 1024 px: la scelta giusta per quasi tutto
  const uid = useId();

  const px = TAGLIE[taglia]!.px;
  const vettoriale = FORMATI.find((f) => f.id === formato)?.vettoriale ?? false;
  const fileName = useMemo(() => {
    const base = nome.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'qr-code';
    return `${base}${formato === 'png' ? `-${px}px` : ''}.${formato}`;
  }, [nome, formato, px]);

  /* EPS: previsto dal piano Pro ma non ancora generato dal server. Meglio
     dirlo che far scaricare un file che non esiste. */
  const disponibile = (f: DownloadFormat) => f !== 'eps' && formatiDisponibili.includes(f);

  return (
    <Modal open={open} onClose={onClose} title={tr("Scarica il QR Code")} size="lg" bare>
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_220px]">
        {/* ------------------------------------------------- opzioni -- */}
        <div className="p-6 sm:p-7">
          <h2 className="text-display-card text-ink">{tr("Scarica il QR Code")}</h2>
          <p className="mt-1 text-body text-ink-muted">
            {tr("Scegli formato e dimensione: l’anteprima è già il file che ottieni.")}
          </p>

          {/* formato */}
          <p className="mt-6 text-label font-semibold text-ink-subtle">{tr("Formato")}</p>
          <div role="radiogroup" aria-label={tr("Formato del file")} className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {FORMATI.map((f) => {
              const ok = disponibile(f.id);
              const attivo = formato === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={attivo}
                  onClick={() => {
                    if (!ok) {
                      onFormatoBloccato?.(f.id);
                      return;
                    }
                    setFormato(f.id);
                  }}
                  className={cn(
                    'relative rounded-input border px-3 py-2.5 text-left transition-colors',
                    attivo
                      ? 'border-indigo-500 bg-indigo-100/60 ring-2 ring-indigo-500/20'
                      : ok
                        ? 'border-line-strong bg-surface hover:border-indigo-500'
                        : 'border-line bg-canvas text-ink-muted',
                  )}
                >
                  <span className="flex items-center justify-between">
                    <span className={cn('text-body font-extrabold', attivo ? 'text-indigo-500' : ok ? 'text-ink' : 'text-ink-muted')}>
                      {tr(f.nome)}
                    </span>
                    {!ok && <Lock size={13} className="text-ink-subtle" aria-hidden />}
                  </span>
                  <span className="mt-0.5 block text-label leading-snug text-ink-muted">
                    {f.id === 'eps' ? tr("In arrivo") : tr(f.descrizione)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* dimensione */}
          <div className="mt-6 flex items-baseline justify-between">
            <p className="text-label font-semibold text-ink-subtle">{tr("Dimensione")}</p>
            {!vettoriale && (
              <p className="text-label text-ink-muted">
                <span className="font-bold text-ink">{tr(px)}{' '}{tr("×")}{' '}{tr(px)}{' '}{tr("px")}</span>{' '}{tr("· in stampa ≈")}{' '}{cmAStampa(px)}{' '}{tr("cm")}
              </p>
            )}
          </div>

          {vettoriale ? (
            <p className="mt-2 rounded-input bg-canvas px-3.5 py-3 text-label leading-relaxed text-ink-muted">
              {tr("Il formato")}{' '}{formato.toUpperCase()}{' '}{tr("è vettoriale: non ha una dimensione fissa e resta nitido a qualsiasi grandezza, dal biglietto da visita all’insegna.")}
            </p>
          ) : (
            <div className="mt-3">
              <input
                id={`${uid}-size`}
                type="range"
                min={0}
                max={TAGLIE.length - 1}
                step={1}
                value={taglia}
                onChange={(e) => setTaglia(Number(e.target.value))}
                aria-valuetext={`${px} pixel, ${TAGLIE[taglia]!.uso}`}
                className="w-full accent-indigo-500"
              />
              <ol className="mt-1 grid grid-cols-5 text-center">
                {TAGLIE.map((t, i) => (
                  <li key={t.px}>
                    <button
                      type="button"
                      onClick={() => setTaglia(i)}
                      className={cn(
                        'w-full py-1 text-label leading-tight transition-colors',
                        i === taglia ? 'font-extrabold text-indigo-500' : 'text-ink-muted hover:text-ink',
                      )}
                    >
                      {t.px >= 4096 ? tr("4K") : `${t.px}px`}
                      <span className="mt-0.5 hidden text-caption font-normal text-ink-subtle sm:block">{t.uso}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <p className="mt-5 flex items-start gap-2 text-label leading-snug text-ink-subtle">
            <Printer size={13} className="mt-0.5 shrink-0" aria-hidden />
            {tr("Per la stampa scegli SVG o PDF, oppure PNG da 1024 px in su. Lascia sempre un bordo bianco attorno al codice.")}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <Button variant="outline" onClick={onClose} uppercase={false}>
              {tr("Annulla")}
            </Button>
            <Button
              variant="primary"
              loading={loading}
              iconLeft={<Download size={15} />}
              onClick={() => void onDownload(formato, px)}
            >
              {tr("Scarica")}{' '}{formato.toUpperCase()}
            </Button>
          </div>
        </div>

        {/* ------------------------------------------------ anteprima -- */}
        <div className="order-first flex flex-col items-center justify-center gap-3 border-b border-line bg-canvas p-6 sm:order-none sm:border-b-0 sm:border-l">
          <QrPreview payload={contenuto ?? nome} design={design} size={148} />
          <p className="max-w-full truncate rounded-pill bg-white px-3 py-1 text-label font-semibold text-ink-muted ring-1 ring-line">
            {tr(fileName)}
          </p>
        </div>
      </div>
    </Modal>
  );
}

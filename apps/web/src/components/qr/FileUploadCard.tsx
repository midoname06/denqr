'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, Info, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useSession } from '@/hooks/useSession';
import { uploadDocumento } from '@/services/filesService';
import { getPublicPlans, type ApiPlan } from '@/services/billingService';
import { friendlyError } from '@/lib/api';
import { formatBytes } from '@/utils/format';
import { FunzionePremiumDialog, type FunzioneBloccata } from './FunzionePremiumDialog';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/** Formati accettati di default (tipo "File"): documenti e immagini. */
export const ACCEPT_DOCUMENTI = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
].join(',');

/** Formati audio (tipo "Music"): mp3/wav. */
export const ACCEPT_AUDIO = [
  '.mp3',
  '.wav',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
].join(',');

/** Etichetta breve per ogni mimetype riconosciuto, per le "pillole" a destra. */
const ETICHETTA_FORMATO: Record<string, string> = {
  'application/pdf': 'PDF',
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'application/msword': 'DOC',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOC',
  'application/vnd.ms-excel': 'XLS',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLS',
  'audio/mpeg': 'MP3',
  'audio/mp3': 'MP3',
  'audio/wav': 'WAV',
  'audio/x-wav': 'WAV',
  'audio/wave': 'WAV',
};

/** Deriva le pillole "Formati supportati" dalla stessa stringa `accept`
    dell'input: un'unica fonte, mai due elenchi che possono disallinearsi. */
function formatiDa(accept: string): string[] {
  const etichette = accept
    .split(',')
    .map((v) => v.trim())
    .filter((v) => v.includes('/'))
    .map((mime) => ETICHETTA_FORMATO[mime])
    .filter((v): v is string => Boolean(v));
  return [...new Set(etichette)];
}

function tipoDi(mime: string): string {
  if (mime === 'application/pdf') return 'pdf';
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('audio/')) return 'audio';
  if (mime.startsWith('video/')) return 'video';
  if (mime.includes('word') || mime.includes('excel') || mime.includes('sheet')) return 'document';
  return 'other';
}

/**
 * FileUploadCard — Passo 1 dei tipi "File" e "Music": dropzone a sinistra,
 * formati accettati e limite del piano a destra.
 *
 * Stesso layout dei generatori di riferimento studiati con Playwright (PDF e
 * MP3 di QR Tiger), nei colori del sito — cambiano solo i formati accettati
 * e il testo del footer, il resto è identico apposta: sono la stessa idea
 * ("carica un file, resta sui nostri server"), non due componenti diversi.
 * A differenza del `FileDrop` generico usato dagli altri campi `file`,
 * questo carica *davvero* il file (vedi `filesService`) e mostra il vero
 * limite di piano dell'utente, non un numero di comodo.
 */
export function FileUploadCard({
  label,
  value,
  fileName,
  fileSize,
  accept = ACCEPT_DOCUMENTI,
  noteDinamico = 'Il QR Code File è disponibile solo in versione dinamica: il file resta sui nostri server e il codice continua a puntarci anche se lo sostituisci.',
  onUploaded,
  onRemove,
}: {
  label: string;
  /** Id del file già caricato (vuoto se nessuno). */
  value: string;
  fileName: string;
  fileSize: number | null;
  /** Formati accettati dall'input (estensioni + mimetype, separati da virgola). */
  accept?: string;
  /** Nota sotto la card: cambia per tipo (es. "QR Code File" vs "Codice QR MP3"). */
  noteDinamico?: string;
  onUploaded: (fileId: string, meta: { fileName: string; kind: string; size: number }) => void;
  onRemove: () => void;
}) {
  const tr = useT();
  const { status: sessionStatus, me } = useSession({ redirect: false });
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [caricando, setCaricando] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);
  const [piani, setPiani] = useState<ApiPlan[] | null>(null);

  /* Piani veri, non un elenco inventato: la fascia "Formati supportati" del
     riferimento mostrava le taglie dei SUOI piani, qui mostriamo le nostre. */
  useEffect(() => {
    getPublicPlans()
      .then((res) => setPiani(res.plans))
      .catch(() => setPiani([]));
  }, []);

  const limiteUpload = Number(me?.entitlements.features.file_upload_max_bytes ?? 0);
  const giorniConservazione = me?.entitlements.features.file_retention_days as number | null | undefined;
  const puoCaricare = Boolean(me) && limiteUpload > 0;
  /* Free: numero massimo di file (3). Negli altri piani `limit` è null:
     il numero è libero, conta solo lo spazio. */
  const quotaFile = me?.entitlements.quotas.files;
  const formatiSupportati = formatiDa(accept);

  const perchePuoiNo = (): FunzioneBloccata | null => {
    if (sessionStatus !== 'unauthenticated' && !me) return null; // sessione ignota
    if (!me) {
      return {
        titolo: 'Serve un account per caricare un file',
        testo:
          'Il file resta sui nostri server così il QR Code può continuare a puntarci: serve un profilo a cui appartenere.',
        motivo: 'registrati',
      };
    }
    if (quotaFile?.exceeded && quotaFile.limit !== null) {
      return {
        titolo: tr('Hai già {n} file caricati', { n: quotaFile.limit }),
        testo: tr('Nel piano {piano} puoi avere fino a {n} file: eliminane uno da “I miei file” nella dashboard, oppure aspetta che scada dopo {giorni} giorni. Con Starter e Pro i file sono quanti vuoi, conta solo lo spazio.', {
          piano: me.entitlements.planName,
          n: quotaFile.limit,
          giorni: giorniConservazione ?? 30,
        }),
        motivo: 'piano',
      };
    }
    if (limiteUpload <= 0) {
      return {
        titolo: 'Il caricamento file parte dal piano Starter',
        testo: tr('Il piano gratuito non include spazio di archiviazione. Dallo Starter puoi caricare {formati}.', { formati: formatiSupportati.join(', ') || 'file' }),
        motivo: 'piano',
      };
    }
    return null;
  };

  const carica = async (file: File) => {
    setErrore(null);
    setCaricando(true);
    try {
      const salvato = await uploadDocumento(file);
      onUploaded(salvato.id, {
        fileName: file.name,
        kind: tipoDi(salvato.mimeType),
        size: salvato.size,
      });
    } catch (e) {
      setErrore(friendlyError(e, 'Caricamento non riuscito. Riprova.'));
    } finally {
      setCaricando(false);
    }
  };

  const scegli = (file?: File | null) => {
    if (!file || caricando) return;
    const motivo = perchePuoiNo();
    if (motivo) {
      setBloccata(motivo);
      return;
    }
    /* Controllo subito, prima di caricare: il server lo rifiuterebbe comunque,
       ma dopo aver aspettato l'invio di tutto il file. */
    if (limiteUpload > 0 && file.size > limiteUpload) {
      setBloccata({
        titolo: tr('Il file supera i {limite} del tuo piano', { limite: formatBytes(limiteUpload) }),
        testo: tr('Questo file pesa {peso}. Con Starter puoi caricare file fino a 10 MB, con Pro fino a 20 MB.', { peso: formatBytes(file.size) }),
        motivo: 'piano',
      });
      return;
    }
    void carica(file);
  };

  /* Solo i piani in vendita (gli stessi della pagina prezzi). */
  const pianiConSpazio = (piani ?? [])
    .filter((p) => p.isPublic && Number(p.features.file_upload_max_bytes ?? 0) > 0)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div>
      <p className="mb-1.5 text-body font-medium text-ink">
        {tr(label)}
        <span className="ml-0.5 text-red-500">*</span>
      </p>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* ------------------------------ dropzone ----------------------------- */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            scegli(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            'flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-input border border-dashed p-6 text-center transition-colors',
            dragging ? 'border-indigo-500 bg-indigo-100/40' : 'border-line-strong bg-canvas/60',
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              scegli(file);
            }}
          />

          {value ? (
            <div className="flex w-full max-w-[260px] items-center gap-3 rounded-input border border-line bg-surface px-3.5 py-3 text-left">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-input bg-canvas text-red-500">
                <FileText size={20} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-label font-semibold text-ink">
                  {tr(fileName) || tr("File caricato")}
                </p>
                {fileSize != null && (
                  <p className="text-label text-ink-subtle">{formatBytes(fileSize)}</p>
                )}
              </div>
              <button
                type="button"
                aria-label={tr("Rimuovi file")}
                onClick={onRemove}
                className="shrink-0 rounded-pill p-1.5 text-ink-subtle transition-colors hover:bg-red-100 hover:text-red-500"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ) : (
            <>
              <Button
                variant="primary"
                size="md"
                loading={caricando}
                iconLeft={!caricando && <Plus size={16} strokeWidth={2.5} />}
                onClick={() => {
                  const motivo = perchePuoiNo();
                  if (motivo) {
                    setBloccata(motivo);
                    return;
                  }
                  inputRef.current?.click();
                }}
              >
                {tr("Carica File")}
              </Button>
              <p className="text-label text-ink-subtle">
                {caricando
                  ? tr("Caricamento…")
                  : puoCaricare
                    ? tr("oppure trascina qui il file")
                    : tr("Incluso dal piano Starter")}
              </p>
            </>
          )}
        </div>

        {/* -------------------------- formati e limiti -------------------------- */}
        <div className="flex flex-col gap-4">
          {formatiSupportati.length > 0 && (
            <div>
              <p className="mb-2 text-label font-semibold text-ink">{tr("Formati supportati:")}</p>
              <div className="flex flex-wrap gap-1.5">
                {formatiSupportati.map((f) => (
                  <Badge key={f} tone="neutral">
                    {tr(f)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {pianiConSpazio.length > 0 && (
            <div>
              <p className="mb-2 text-label font-semibold text-ink">{tr("Limite per piano:")}</p>
              {/* Una taglia per piano, come nel riferimento: numero grande in
                  cima, pillola col segno di spunta sotto. Divisori verticali
                  invece di riquadri separati — è una scala unica, non quattro
                  card indipendenti. */}
              <div className="flex divide-x divide-line rounded-input border border-line">
                {pianiConSpazio.map((p) => {
                  const attivo = me?.entitlements.planCode === p.code;
                  return (
                    <div
                      key={p.code}
                      className={cn(
                        'flex min-w-0 flex-1 flex-col items-center gap-1.5 px-1.5 py-3 text-center',
                        attivo && 'bg-indigo-100/40',
                      )}
                    >
                      <span
                        className={cn(
                          'text-[17px] font-extrabold leading-none',
                          attivo ? 'text-indigo-500' : 'text-ink-subtle',
                        )}
                      >
                        {formatBytes(Number(p.features.file_upload_max_bytes ?? 0))}
                      </span>
                      <span
                        className={cn(
                          'flex items-center gap-1 rounded-pill px-2 py-0.5 text-caption font-semibold',
                          attivo ? 'bg-indigo-500 text-white' : 'bg-canvas text-ink-muted',
                        )}
                      >
                        <CheckCircle2 size={11} className="shrink-0" aria-hidden />
                        <span className="truncate">{tr(p.name)}</span>
                      </span>
                      <span className={cn('text-caption font-semibold', attivo ? 'text-ink' : 'text-ink-muted')}>
                        {typeof p.features.file_retention_days === 'number' ? tr('Online {n} giorni', { n: p.features.file_retention_days }) : tr("Per sempre")}
                      </span>
                      <span className="text-caption text-ink-muted">
                        {typeof p.features.file_count_limit === 'number' ? tr('Max {n} file', { n: p.features.file_count_limit }) : tr('File illimitati')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {errore && <p className="mt-2 text-label text-red-500">{tr(errore)}</p>}

      {typeof giorniConservazione === 'number' && (
        <p className="mt-3 rounded-[14px] border border-yellow-500/50 bg-yellow-100/50 px-3.5 py-2.5 text-label leading-snug text-ink">
          <b>{tr("Piano")}{' '}{tr(me?.entitlements.planName)}:</b>{' '}{tr("il file resta online")}{' '}{tr(giorniConservazione)}{' '}{tr("giorni, poi viene eliminato e il QR mostra “file non più disponibile”. Ti avvisiamo via email una settimana prima.")}{' '}
          <a href="/prezzi" className="font-semibold underline underline-offset-2">{tr("Passa a Starter o Pro")}</a>{' '}{tr("per tenerlo per sempre.")}
        </p>
      )}

      <p className="mt-3 flex items-start gap-1.5 text-label leading-snug text-ink-subtle">
        <Info size={13} className="mt-0.5 shrink-0 text-indigo-500" aria-hidden />
        {tr(noteDinamico)}
      </p>

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />
    </div>
  );
}

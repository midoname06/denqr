'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Alert } from '@/components/ui/Alert';
import { friendlyError } from '@/lib/api';
import { cercaFotoStock, segnalaFotoStock, type FotoStock } from '@/services/menuService';
import { useT } from '@/i18n/Traduzioni';

/**
 * Foto stock per i piatti e le sezioni del menu (Unsplash, via API nostra).
 * Si apre già con il nome del piatto come ricerca; un tocco sulla foto la
 * mette al posto dell'upload.
 */
export function StockFotoModal({
  open,
  ricercaIniziale,
  onClose,
  onScegli,
}: {
  open: boolean;
  ricercaIniziale: string;
  onClose: () => void;
  onScegli: (url: string) => void;
}) {
  const tr = useT();
  const [q, setQ] = useState(ricercaIniziale);
  const [foto, setFoto] = useState<FotoStock[]>([]);
  const [busy, setBusy] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  async function cerca(termine: string) {
    const t = termine.trim();
    if (t.length < 2) return;
    setBusy(true);
    setErrore(null);
    try {
      setFoto(await cercaFotoStock(t));
    } catch (e) {
      setErrore(friendlyError(e, 'Ricerca non riuscita.'));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    setQ(ricercaIniziale);
    setFoto([]);
    setErrore(null);
    if (ricercaIniziale.trim().length >= 2) void cerca(ricercaIniziale);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo all'apertura
  }, [open, ricercaIniziale]);

  return (
    <Modal open={open} onClose={onClose} size="lg" title={tr("Foto stock")} description={tr("Foto gratuite da Unsplash. Cerca il piatto in italiano o in inglese.")}>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void cerca(q);
        }}
      >
        <Input containerClassName="flex-1" label={tr("Cerca")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("Es. pizza margherita")} autoFocus />
        <Button type="submit" variant="primary" size="md" className="self-end" loading={busy} iconLeft={<Search size={14} />}>
          {tr("Cerca")}
        </Button>
      </form>
      {errore && <Alert tone="error" className="mt-3">{tr(errore)}</Alert>}
      <div className="mt-4 grid max-h-[50vh] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
        {foto.map((f) => (
          <button
            key={f.id}
            type="button"
            title={f.alt}
            onClick={() => {
              segnalaFotoStock(f.download);
              onScegli(f.url);
              onClose();
            }}
            className="group relative aspect-square overflow-hidden rounded-input border border-line bg-canvas transition-transform hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- CDN esterno */}
            <img src={f.anteprima} alt={f.alt} loading="lazy" className="size-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 truncate bg-navy-900/70 px-1.5 py-0.5 text-caption text-white opacity-0 transition-opacity group-hover:opacity-100">
              {f.autore}
            </span>
          </button>
        ))}
        {!busy && foto.length === 0 && !errore && (
          <p className="col-span-full py-6 text-center text-label text-ink-muted">{tr("Nessuna foto ancora: cerca un piatto.")}</p>
        )}
      </div>
      <p className="mt-3 text-label text-ink-subtle">
        {tr("Foto di")}{' '}
        <a href="https://unsplash.com/?utm_source=denqr&utm_medium=referral" target="_blank" rel="noopener noreferrer" className="underline">
          {tr("Unsplash")}
        </a>
        {tr(", licenza gratuita anche per uso commerciale.")}
      </p>
    </Modal>
  );
}

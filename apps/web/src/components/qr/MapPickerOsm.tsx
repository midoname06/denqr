'use client';

// Senza il CSS di Leaflet i tasselli si impilano fuori posto e i controlli
// spariscono: va importato accanto al componente che usa la mappa.
import 'leaflet/dist/leaflet.css';

import { useEffect, useId, useRef, useState } from 'react';
import { Loader2, LocateFixed, Search } from 'lucide-react';
import { useT } from '@/i18n/Traduzioni';

/**
 * Mappa vera per il QR "Posizione".
 *
 * Tasselli OpenStreetMap via Leaflet: nessuna chiave, nessuna fatturazione.
 * Il pin si trascina, la mappa si sposta e si zooma, e a ogni movimento le
 * coordinate risalgono al form — così il codice può contenere un `geo:` con
 * la posizione esatta invece di una ricerca testuale approssimativa.
 *
 * Leaflet si importa **dinamicamente** dentro a `useEffect`: tocca `window`
 * al momento del caricamento del modulo e in fase di render sul server non
 * esiste, quindi un import statico farebbe fallire la pagina.
 */
export interface Posizione {
  address: string;
  lat: number | null;
  lng: number | null;
}

/** Milano: un punto di partenza qualsiasi, ma non in mezzo all'oceano. */
const PARTENZA = { lat: 45.4642, lng: 9.19 };

export function MapPickerOsm({
  value,
  onChange,
  height = 320,
  className,
}: {
  value: Posizione;
  onChange: (v: Posizione) => void;
  height?: number;
  className?: string;
}) {
  const tr = useT();
  const idMappa = useId().replace(/:/g, '');
  const contenitore = useRef<HTMLDivElement>(null);
  const mappa = useRef<import('leaflet').Map | null>(null);
  const pin = useRef<import('leaflet').Marker | null>(null);
  const [ricerca, setRicerca] = useState('');
  const [occupato, setOccupato] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  /* `onChange` cambia identità a ogni render del genitore: tenerla in un ref
     evita di ricreare la mappa da zero a ogni battuta di tasto. */
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    let vivo = true;
    let ripulisci = () => {};

    void (async () => {
      const L = (await import('leaflet')).default;
      if (!vivo || !contenitore.current || mappa.current) return;

      const partenza =
        value.lat != null && value.lng != null ? { lat: value.lat, lng: value.lng } : PARTENZA;

      const m = L.map(contenitore.current, { attributionControl: true }).setView(
        [partenza.lat, partenza.lng],
        value.lat != null ? 16 : 12,
      );
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap',
      }).addTo(m);

      /* Icona disegnata qui: le immagini di default di Leaflet arrivano da un
         percorso relativo al CSS, che con il bundler non si risolve — il pin
         sparirebbe. */
      const icona = L.divIcon({
        className: '',
        html:
          '<div style="width:26px;height:36px"><svg viewBox="0 0 26 36" width="26" height="36">' +
          '<path d="M13 0C5.8 0 0 5.8 0 13c0 9.2 13 23 13 23s13-13.8 13-23C26 5.8 20.2 0 13 0z" fill="#FD292C"/>' +
          '<circle cx="13" cy="13" r="5" fill="#fff"/></svg></div>',
        iconSize: [26, 36],
        iconAnchor: [13, 36],
      });

      const p = L.marker([partenza.lat, partenza.lng], { draggable: true, icon: icona }).addTo(m);

      const aggiorna = async (lat: number, lng: number) => {
        onChangeRef.current({ address: value.address, lat, lng });
        // Indirizzo leggibile dalle coordinate, per non lasciare il campo vuoto.
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
            { headers: { accept: 'application/json' } },
          ).then((x) => x.json());
          if (r?.display_name) onChangeRef.current({ address: r.display_name, lat, lng });
        } catch {
          /* Senza rete l'indirizzo resta quello scritto a mano: le coordinate
             sono già corrette, che è la cosa che conta per il codice. */
        }
      };

      p.on('dragend', () => {
        const { lat, lng } = p.getLatLng();
        void aggiorna(lat, lng);
      });
      m.on('click', (e: import('leaflet').LeafletMouseEvent) => {
        p.setLatLng(e.latlng);
        void aggiorna(e.latlng.lat, e.latlng.lng);
      });

      mappa.current = m;
      pin.current = p;
      ripulisci = () => {
        m.remove();
        mappa.current = null;
        pin.current = null;
      };
    })();

    return () => {
      vivo = false;
      ripulisci();
    };
    // Si costruisce una volta sola: gli aggiornamenti passano dai ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Cerca un indirizzo e ci porta la mappa. */
  const cerca = async () => {
    const q = ricerca.trim();
    if (!q) return;
    setErrore(null);
    setOccupato(true);
    try {
      const risultati = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}`,
        { headers: { accept: 'application/json' } },
      ).then((r) => r.json());
      const primo = risultati?.[0];
      if (!primo) {
        setErrore('Nessun risultato per questo indirizzo.');
        return;
      }
      const lat = Number(primo.lat);
      const lng = Number(primo.lon);
      mappa.current?.setView([lat, lng], 16);
      pin.current?.setLatLng([lat, lng]);
      onChangeRef.current({ address: primo.display_name ?? q, lat, lng });
    } catch {
      setErrore('Ricerca non riuscita. Controlla la connessione.');
    } finally {
      setOccupato(false);
    }
  };

  return (
    <div className={className}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={15}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle"
          />
          <input
            type="text"
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void cerca();
              }
            }}
            placeholder={tr("Cerca un indirizzo — es. Via Roma 10, Milano")}
            aria-label={tr("Cerca un indirizzo")}
            className="h-11 w-full rounded-input border border-line-strong bg-white pr-3 pl-9 text-body text-ink outline-none placeholder:text-ink-subtle focus:border-indigo-500"
          />
        </div>
        <button
          type="button"
          onClick={() => void cerca()}
          disabled={occupato}
          className="flex h-11 shrink-0 items-center gap-2 rounded-input bg-navy-900 px-4 text-label font-bold text-white transition-colors hover:bg-navy-700 disabled:opacity-60"
        >
          {occupato ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <LocateFixed size={15} aria-hidden />}
          {tr("Trova")}
        </button>
      </div>

      {errore && <p className="mt-2 text-label text-red-500">{tr(errore)}</p>}

      <div
        id={idMappa}
        ref={contenitore}
        style={{ height }}
        className="mt-3 overflow-hidden rounded-input border border-line"
      />

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {(
          [
            ['Latitudine', value.lat],
            ['Longitudine', value.lng],
          ] as const
        ).map(([etichetta, n]) => (
          <div
            key={etichetta}
            className="rounded-input border border-line bg-canvas/60 px-3.5 py-2.5 text-body"
          >
            <span className="text-ink-muted">{tr(etichetta)}: </span>
            <span className="font-semibold text-ink">{n != null ? n.toFixed(6) : '—'}</span>
          </div>
        ))}
      </div>

      <p className="mt-2 text-label text-ink-subtle">
        {tr("Trascina il pin o clicca sulla mappa per spostare la posizione.")}
      </p>
    </div>
  );
}

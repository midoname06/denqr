'use client';

import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import { useEffect, useRef, useState } from 'react';
import { Loader2, LocateFixed, Search } from 'lucide-react';
import type { Posizione } from './MapPickerOsm';
import { useT } from '@/i18n/Traduzioni';

/**
 * Mappa Google per il QR "Posizione".
 *
 * Stessa interfaccia di `MapPickerOsm` (ricerca, pin trascinabile, click
 * sulla mappa, coordinate che risalgono al form) ma con i tasselli, la
 * ricerca e la geocodifica inversa di Google Maps. Richiede
 * `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: senza, `MapPicker` ripiega su OSM.
 *
 * Il caricamento dell'SDK è lazy e centralizzato dal loader ufficiale:
 * chiamare `setOptions` più volte è innocuo, l'API si scarica una volta.
 */

const PARTENZA = { lat: 45.4642, lng: 9.19 }; // Milano

export function MapPickerGoogle({
  apiKey,
  value,
  onChange,
  height = 320,
  className,
}: {
  apiKey: string;
  value: Posizione;
  onChange: (v: Posizione) => void;
  height?: number;
  className?: string;
}) {
  const tr = useT();
  const contenitore = useRef<HTMLDivElement>(null);
  const mappa = useRef<google.maps.Map | null>(null);
  const pin = useRef<google.maps.Marker | null>(null);
  const geocoder = useRef<google.maps.Geocoder | null>(null);
  const [ricerca, setRicerca] = useState('');
  const [occupato, setOccupato] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [pronta, setPronta] = useState(false);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const addressRef = useRef(value.address);
  addressRef.current = value.address;

  useEffect(() => {
    let vivo = true;

    /* Google non rifiuta la chiave al caricamento: l'SDK parte, la mappa
       si disegna e poi diventa grigia chiamando `gm_authFailure`. Senza
       questo aggancio l'utente vedrebbe un riquadro vuoto senza motivo. */
    (window as Window & { gm_authFailure?: () => void }).gm_authFailure = () => {
      if (vivo) setErrore('Chiave Google Maps non valida o non autorizzata per questo dominio.');
    };

    void (async () => {
      try {
        setOptions({ key: apiKey, v: 'weekly', language: 'it', region: 'IT' });
        const [{ Map }, { Marker }, { Geocoder }] = await Promise.all([
          importLibrary('maps'),
          importLibrary('marker'),
          importLibrary('geocoding'),
        ]);
        if (!vivo || !contenitore.current || mappa.current) return;

        const partenza =
          value.lat != null && value.lng != null ? { lat: value.lat, lng: value.lng } : PARTENZA;

        const m = new Map(contenitore.current, {
          center: partenza,
          zoom: value.lat != null ? 16 : 12,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          clickableIcons: false,
          gestureHandling: 'greedy',
        });

        /* Stesso pin rosso della mappa OSM: l'utente non deve accorgersi
           del cambio di fornitore guardando l'indicatore. */
        const p = new Marker({
          map: m,
          position: partenza,
          draggable: true,
          icon: {
            url:
              'data:image/svg+xml;charset=utf-8,' +
              encodeURIComponent(
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 36" width="26" height="36"><path d="M13 0C5.8 0 0 5.8 0 13c0 9.2 13 23 13 23s13-13.8 13-23C26 5.8 20.2 0 13 0z" fill="#FD292C"/><circle cx="13" cy="13" r="5" fill="#fff"/></svg>',
              ),
            scaledSize: new google.maps.Size(26, 36),
            anchor: new google.maps.Point(13, 36),
          },
        });

        const g = new Geocoder();

        const aggiorna = (lat: number, lng: number) => {
          onChangeRef.current({ address: addressRef.current, lat, lng });
          // Indirizzo leggibile dalle coordinate, per non lasciare il campo vuoto.
          g.geocode({ location: { lat, lng } })
            .then((r) => {
              const primo = r.results[0];
              if (primo?.formatted_address) {
                onChangeRef.current({ address: primo.formatted_address, lat, lng });
              }
            })
            .catch(() => {
              /* Le coordinate sono già nel form: è quello che conta per il codice. */
            });
        };

        p.addListener('dragend', () => {
          const pos = p.getPosition();
          if (pos) aggiorna(pos.lat(), pos.lng());
        });
        m.addListener('click', (e: google.maps.MapMouseEvent) => {
          if (!e.latLng) return;
          p.setPosition(e.latLng);
          aggiorna(e.latLng.lat(), e.latLng.lng());
        });

        mappa.current = m;
        pin.current = p;
        geocoder.current = g;
        setPronta(true);
      } catch (err) {
        console.error('[MapPickerGoogle]', err);
        if (vivo) setErrore('Google Maps non è disponibile al momento.');
      }
    })();

    return () => {
      vivo = false;
      pin.current?.setMap(null);
      mappa.current = null;
      pin.current = null;
    };
    // Si costruisce una volta sola: gli aggiornamenti passano dai ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Cerca un indirizzo con la geocodifica Google e ci porta la mappa. */
  const cerca = async () => {
    const q = ricerca.trim();
    if (!q || !geocoder.current) return;
    setErrore(null);
    setOccupato(true);
    try {
      const r = await geocoder.current.geocode({ address: q, region: 'IT' });
      const primo = r.results[0];
      if (!primo) {
        setErrore('Nessun risultato per questo indirizzo.');
        return;
      }
      const loc = primo.geometry.location;
      const lat = loc.lat();
      const lng = loc.lng();
      mappa.current?.setCenter(loc);
      mappa.current?.setZoom(16);
      pin.current?.setPosition(loc);
      onChangeRef.current({ address: primo.formatted_address ?? q, lat, lng });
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
          disabled={occupato || !pronta}
          className="flex h-11 shrink-0 items-center gap-2 rounded-input bg-navy-900 px-4 text-label font-bold text-white transition-colors hover:bg-navy-700 disabled:opacity-60"
        >
          {occupato ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <LocateFixed size={15} aria-hidden />}
          {tr("Trova")}
        </button>
      </div>

      {errore && <p className="mt-2 text-label text-red-500">{tr(errore)}</p>}

      <div
        ref={contenitore}
        style={{ height }}
        className="mt-3 overflow-hidden rounded-input border border-line bg-canvas"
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

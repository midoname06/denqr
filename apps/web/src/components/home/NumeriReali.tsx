'use client';

import { useEffect, useState } from 'react';
import { getStatisticheSito, type StatisticheSito } from '@/services/publicService';
import { useLingua, useT } from '@/i18n/Traduzioni';

/**
 * Numeri veri del prodotto (QR creati, scansioni registrate), presi dal
 * database. Compaiono solo sopra una soglia: scrivere "37 QR Code creati" non
 * convince nessuno, e un numero inventato sarebbe peggio. Finché le soglie non
 * sono raggiunte (o l'API non risponde) il componente non mostra nulla.
 */
export const SOGLIA_QR = 1_000;
export const SOGLIA_SCANSIONI = 10_000;

export function NumeriReali() {
  const tr = useT();
  const lingua = useLingua();
  const [dati, setDati] = useState<StatisticheSito | null>(null);

  useEffect(() => {
    let attivo = true;
    getStatisticheSito()
      .then((d) => attivo && setDati(d))
      .catch(() => undefined);
    return () => {
      attivo = false;
    };
  }, []);

  if (!dati) return null;
  const voci = [
    dati.qr >= SOGLIA_QR && { valore: dati.qr, etichetta: tr("QR Code creati") },
    dati.scansioni >= SOGLIA_SCANSIONI && { valore: dati.scansioni, etichetta: tr("scansioni registrate") },
  ].filter(Boolean) as { valore: number; etichetta: string }[];
  if (voci.length === 0) return null;

  /* Arrotondato per difetto alla cifra "tonda" sotto: "12.800" → "12.000+". */
  const tondo = (n: number) => {
    const base = 10 ** Math.max(2, String(n).length - 2);
    return Math.floor(n / base) * base;
  };

  return (
    <section className="pb-4 lg:pb-8">
      <div className="container-site">
        <ul className="flex flex-wrap items-baseline justify-center gap-x-10 gap-y-3 text-center">
          {voci.map((v) => (
            <li key={v.etichetta} className="text-body-lg text-ink-muted">
              <span className="font-display-wise text-[36px] leading-none text-ink">
                {tondo(v.valore).toLocaleString(LOCALE_DATE_SITO[lingua])}+
              </span>{' '}
              <span className="font-semibold">{v.etichetta}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const LOCALE_DATE_SITO: Record<string, string> = { it: 'it-IT', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', de: 'de-DE' };

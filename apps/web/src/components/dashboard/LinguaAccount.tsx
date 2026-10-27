'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ProviderTraduzioni } from '@/i18n/Traduzioni';
import { LINGUA_BASE, type Lingua } from '@/i18n/lingue';

type Dizionario = Record<string, string>;
const cache = new Map<Lingua, Dizionario>([[LINGUA_BASE, {}]]);

/**
 * Lingua della dashboard: quella dell'account (`me.user.locale`), non
 * l'indirizzo come nel sito pubblico. Il dizionario si carica al primo uso
 * e resta in memoria; finché arriva non si mostra nulla, per non far
 * comparire l'italiano per un attimo.
 */
export function LinguaAccount({ lingua, children }: { lingua: Lingua; children: ReactNode }) {
  /* Lingua e dizionario cambiano insieme: mentre arriva il dizionario nuovo
     resta quello vecchio con la SUA lingua. Prima la lingua passava subito a
     "fr" con il dizionario italiano (vuoto), e chi leggeva la lingua al primo
     disegno (es. un modello di modulo) restava in italiano. */
  const [attuale, setAttuale] = useState<{ lingua: Lingua; dizionario: Dizionario } | undefined>(() => {
    const d = cache.get(lingua);
    return d ? { lingua, dizionario: d } : undefined;
  });

  /* `<html lang>` della dashboard segue la lingua dell'account. */
  useEffect(() => {
    document.documentElement.lang = lingua;
  }, [lingua]);

  useEffect(() => {
    const giaPronto = cache.get(lingua);
    if (giaPronto) {
      setAttuale({ lingua, dizionario: giaPronto });
      return;
    }
    let attivo = true;
    void import(`@/i18n/dizionari/${lingua}.json`)
      .then((mod: { default: Dizionario }) => {
        cache.set(lingua, mod.default);
        if (attivo) setAttuale({ lingua, dizionario: mod.default });
      })
      .catch(() => attivo && setAttuale({ lingua, dizionario: {} }));
    return () => {
      attivo = false;
    };
  }, [lingua]);

  if (!attuale) return null;
  return (
    <ProviderTraduzioni lingua={attuale.lingua} dizionario={attuale.dizionario}>
      {children}
    </ProviderTraduzioni>
  );
}

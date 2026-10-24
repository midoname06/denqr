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
  const [dizionario, setDizionario] = useState<Dizionario | undefined>(() => cache.get(lingua));

  /* `<html lang>` della dashboard segue la lingua dell'account. */
  useEffect(() => {
    document.documentElement.lang = lingua;
  }, [lingua]);

  useEffect(() => {
    const giaPronto = cache.get(lingua);
    if (giaPronto) {
      setDizionario(giaPronto);
      return;
    }
    let attivo = true;
    void import(`@/i18n/dizionari/${lingua}.json`)
      .then((mod: { default: Dizionario }) => {
        cache.set(lingua, mod.default);
        if (attivo) setDizionario(mod.default);
      })
      .catch(() => attivo && setDizionario({}));
    return () => {
      attivo = false;
    };
  }, [lingua]);

  if (!dizionario) return null;
  return (
    <ProviderTraduzioni lingua={lingua} dizionario={dizionario}>
      {children}
    </ProviderTraduzioni>
  );
}

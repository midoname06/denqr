import type { DenqrFormData, DenqrPageData } from '@qrv/core';

/**
 * Le pagine e i moduli d'esempio delle vetrine sono scritti in italiano: qui
 * passano dal dizionario della lingua del sito, così chi arriva da /es o /de
 * vede l'anteprima nella sua lingua. Nomi, indirizzi e contatti restano.
 */
type Tr = (testo: string) => string;

export function paginaTradotta(d: DenqrPageData, tr: Tr): DenqrPageData {
  return {
    ...d,
    role: d.role ? tr(d.role) : d.role,
    bio: d.bio ? tr(d.bio) : d.bio,
    blocks: d.blocks?.map((b) => ({ ...b, label: b.label ? tr(b.label) : b.label })),
  };
}

export function moduloTradotto(d: DenqrFormData, tr: Tr, lingua: string): DenqrFormData {
  return {
    ...d,
    lang: lingua as DenqrFormData['lang'],
    title: d.title ? tr(d.title) : d.title,
    description: d.description ? tr(d.description) : d.description,
    submitLabel: d.submitLabel ? tr(d.submitLabel) : d.submitLabel,
    fields: d.fields.map((f) => ({
      ...f,
      label: f.label ? tr(f.label) : f.label,
      options: f.options?.map((o) => tr(o)),
    })),
  };
}

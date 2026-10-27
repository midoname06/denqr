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

/**
 * Vale anche per i modelli pronti di DenQr Form: scegliendone uno dall'area
 * riservata in francese, il modulo nasce in francese (lingua compresa).
 * Le risposte giuste dei quiz passano dallo stesso dizionario delle opzioni,
 * così restano uguali a una delle scelte.
 */
export function moduloTradotto(d: DenqrFormData, tr: Tr, lingua: string): DenqrFormData {
  const t = (s: string | undefined) => (s ? tr(s) : s);
  return {
    ...d,
    lang: lingua as DenqrFormData['lang'],
    title: t(d.title) ?? '',
    description: t(d.description),
    submitLabel: t(d.submitLabel),
    thanksTitle: t(d.thanksTitle),
    thanksText: t(d.thanksText),
    fields: d.fields.map((f) => ({
      ...f,
      label: t(f.label) ?? '',
      help: t(f.help),
      placeholder: t(f.placeholder),
      options: f.options?.map((o) => tr(o)),
      correct: f.correct?.map((o) => tr(o)),
    })),
  };
}

import type { DenqrFormData, DenqrPageData, MenuPageData, QuizData } from '@qrv/core';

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

/**
 * Menu pronti del builder: copertina, sottotitolo, sezioni, note e descrizioni
 * passano dalla lingua dell'area riservata, che diventa la lingua del menu.
 * I nomi propri dei piatti (Tiramisù, Margherita…) non sono nel dizionario e
 * restano come sono, come in qualsiasi ristorante italiano all'estero.
 */
export function menuTradotto(d: MenuPageData, tr: Tr, lingua: string): MenuPageData {
  const t = (s: string | undefined) => (s ? tr(s) : s);
  return {
    ...d,
    language: lingua,
    description: t(d.description),
    heroTitle: t(d.heroTitle),
    heroSubtitle: t(d.heroSubtitle),
    sections: d.sections.map((s) => ({
      ...s,
      name: t(s.name) ?? '',
      note: t(s.note),
      items: s.items.map((i) => ({ ...i, name: t(i.name) ?? '', description: t(i.description) })),
    })),
  };
}

/**
 * Modelli pronti di DenQr Quiz: titolo, descrizione, domande e risposte
 * passano dalla lingua dell'area riservata, che diventa la lingua del quiz.
 * La risposta giusta è un indice, quindi resta valida.
 */
export function quizTradotto<T extends Pick<QuizData, 'title' | 'description' | 'domande'>>(d: T, tr: Tr): T {
  return {
    ...d,
    title: tr(d.title),
    description: d.description ? tr(d.description) : d.description,
    domande: d.domande.map((q) => ({ ...q, testo: tr(q.testo), opzioni: q.opzioni.map((o) => tr(o)) })),
  };
}

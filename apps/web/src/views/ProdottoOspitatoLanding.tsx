'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  IDEALAB_IMPOSTAZIONI_DEFAULT,
  idealabDocument,
  lostDocument,
  quizDocument,
  voteDocument,
  type FormLang,
} from '@qrv/core';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { Accordion } from '@/components/ui/Accordion';
import { Section } from '@/components/site/Sections';
import { QrPreview } from '@/components/qr/QrPreview';
import { DEFAULT_DESIGN } from '@/types/qr';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { chiaveContenuto } from '@/utils/chiaveContenuto';
import { PRODOTTI_OSPITATI, type ProdottoOspitato } from '@/content/prodottiOspitati';

type Traduttore = (testo: string) => string;

/**
 * La pagina che apre chi inquadra il QR, con dati d'esempio nella lingua del
 * sito: la generano le stesse funzioni di @qrv/core usate dal redirect, così
 * l'hero mostra il prodotto vero e non un disegno.
 */
function documentoEsempio(prodotto: ProdottoOspitato, tr: Traduttore, lang: FormLang, origine: string): string {
  const comuni = { firmaHref: 'https://denqr.com', anteprima: true as const };
  switch (prodotto) {
    case 'lost':
      return lostDocument(
        {
          nome: tr('Chiavi di casa'),
          categoria: 'chiavi',
          descrizione: tr('Portachiavi rosso con tre chiavi. Se le trovi, scrivimi: ricompensa garantita!'),
          stato: 'smarrito',
          lang,
        },
        { ...comuni, inviaUrl: '#', privacyHref: 'https://denqr.com/privacy' },
      );
    case 'quiz':
      return quizDocument(
        {
          title: tr('Quiz di scienze'),
          description: tr('Cinque domande sul sistema solare. Pronti?'),
          domande: [
            { id: 'a', tipo: 'multipla', testo: tr('Qual è il pianeta più grande del sistema solare?'), opzioni: [tr('Marte'), tr('Giove'), tr('Saturno')], corretta: 1 },
            { id: 'b', tipo: 'vf', testo: tr('La Luna ha una luce propria.'), opzioni: [], corretta: 1 },
          ],
          classifica: true,
          pubblicato: true,
          tema: 'lavagna',
          lang,
        },
        { ...comuni, inizioUrl: '#', fineUrl: '#' },
      );
    case 'vote':
      return voteDocument(
        {
          titolo: tr('Festa di fine anno'),
          domanda: tr('Dove facciamo la festa di fine anno?'),
          opzioni: [
            { id: 'a', testo: tr('In spiaggia') },
            { id: 'b', testo: tr('In pizzeria') },
            { id: 'c', testo: tr('In palestra') },
          ],
          stato: 'attiva',
          anonimo: true,
          votoUnico: true,
          lang,
        },
        { ...comuni, votaUrl: '#', risultatiUrl: '#', codiceUrl: '#', gettone: 'anteprima' },
      );
    case 'idealab':
      return idealabDocument(
        {
          ...IDEALAB_IMPOSTAZIONI_DEFAULT,
          title: tr("Idee per migliorare l'ufficio"),
          description: tr('Hai un’idea per lavorare meglio? Scrivila qui, anche in forma anonima.'),
          voting: true,
          lang,
        },
        {
          ...comuni,
          actionUrl: '#',
          flagBase: origine ? `${origine}/flags` : undefined,
          communityAnteprima: {
            voting: true,
            idee: [
              { id: 'a', titolo: tr('Una macchinetta del caffè in più al secondo piano'), estratto: tr('La mattina c’è sempre la fila.'), categoria: null, voti: 12, votata: false },
              { id: 'b', titolo: tr('Una bacheca per le proposte del mese'), estratto: tr('Così tutti vedono cosa è stato scelto e perché.'), categoria: null, voti: 7, votata: false },
            ],
          },
        },
      );
  }
}

/** Il telefono con dentro la pagina vera; i link non portano fuori dall'anteprima. */
function AnteprimaTelefono({ prodotto }: { prodotto: ProdottoOspitato }) {
  const tr = useT();
  const lingua = useLingua();
  /* Letta dopo il montaggio: sul server non c'è, e l'HTML deve coincidere. */
  const [origine, setOrigine] = useState('');
  useEffect(() => setOrigine(window.location.origin), []);
  const srcDoc = useMemo(() => {
    const html = documentoEsempio(prodotto, tr, lingua as FormLang, origine);
    const stile = '<style>html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}html,body{scrollbar-width:none}body{padding-top:36px}</style>';
    const blocca = `<script>document.addEventListener('click',function(e){if(e.target.closest('a'))e.preventDefault()});document.addEventListener('submit',function(e){e.preventDefault()},true)</script>`;
    return html.replace('</head>', `${stile}</head>`).replace('</body>', `${blocca}</body>`);
  }, [prodotto, tr, lingua, origine]);
  return (
    <div className="w-full max-w-[320px] [mask-image:linear-gradient(to_bottom,#000_84%,transparent_100%)]">
      <div className="rounded-[42px] bg-ink p-2.5 shadow-[0_24px_60px_-20px_rgba(14,15,12,0.45)]">
        <div className="relative overflow-hidden rounded-[32px] bg-white" style={{ height: 560 }}>
          <span aria-hidden className="absolute top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-pill bg-ink" />
          <iframe
            key={chiaveContenuto(srcDoc)}
            title={tr('Anteprima della pagina sul telefono')}
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            loading="lazy"
            className="block h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}

/** Pagina pubblica di un sistema ospitato (Lost, Quiz, Vote, IdeaLab): contenuti in `content/prodottiOspitati.ts`. */
export function ProdottoOspitatoLanding({ prodotto }: { prodotto: ProdottoOspitato }) {
  const tr = useT();
  const c = PRODOTTI_OSPITATI[prodotto];
  const Icona = c.icona;
  return (
    <>
      {/* ------------------------------------------------------- hero -- */}
      <section className="relative overflow-hidden bg-canvas-soft">
        <div className="container-site grid grid-cols-1 items-center gap-12 pt-12 pb-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pt-12 lg:pb-14">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-label font-semibold tracking-[0.06em] text-yellow-500">
              <Icona size={14} aria-hidden />{' '}{tr(c.badge)}
            </p>
            <h1 className="mt-6 text-display-hero text-ink">
              {tr(c.heroTitolo)}{' '}<span className="text-ink-deep">{tr(c.heroAccento)}</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.45] font-medium text-ink lg:text-[20px]">{tr(c.heroSottotitolo)}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink to={c.crea} variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
                {tr(c.ctaLabel)}
              </ButtonLink>
              <ButtonLink to="#come-funziona" variant="outline" size="lg">
                {tr('Come funziona')}
              </ButtonLink>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
              {c.fiducia.map((t) => (
                <li key={t} className="flex items-center gap-2 text-body text-ink-muted">
                  <span className="flex size-4.5 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {tr(t)}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120} className="relative mx-auto flex w-full max-w-[520px] items-center justify-center gap-4 sm:gap-6">
            <div className="hidden shrink-0 flex-col items-center sm:flex">
              <div className="rounded-[22px] bg-surface p-3 shadow-card ring-1 ring-line">
                <QrPreview payload={`https://denqr.com${c.path}`} design={{ ...DEFAULT_DESIGN, foreground: '#0E0F0C' }} size={112} showBrackets={false} />
              </div>
              <svg viewBox="0 0 120 40" className="mt-3 h-8 w-24 text-ink" fill="none" aria-hidden>
                <path d="M4 8c30 26 70 30 104 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 7" />
                <path d="M100 16l10 9-13 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="mt-1 text-label font-semibold text-ink-muted">{tr('Inquadra')}</p>
            </div>
            <AnteprimaTelefono prodotto={prodotto} />
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------- tre passi -- */}
      <section id="come-funziona" className="scroll-mt-24 py-16 lg:py-24">
        <div className="container-site">
          <h2 className="section-title">{tr(c.passiTitolo)}</h2>
          <ol className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-3">
            {c.passi.map((p, i) => (
              <li key={p.titolo} className="border-t-2 border-ink pt-5">
                <span className="font-display-wise text-[44px] leading-none text-ink-deep">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 text-[20px] leading-tight font-semibold text-ink">{tr(p.titolo)}</h3>
                <p className="mt-2 text-body text-ink-muted">{tr(p.testo)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* --------------------------------------------------- vantaggi -- */}
      <section className="pb-16 lg:pb-24">
        <div className="container-site">
          <div className="overflow-hidden rounded-panel bg-ink-deep px-6 py-12 text-white md:px-12 lg:py-16">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <h2 className="font-display-wise text-[40px] leading-[0.92] uppercase lg:text-[56px]">
                  {tr(c.vantaggiTitolo)}{' '}<span className="text-yellow-500">{tr(c.vantaggiAccento)}</span>
                </h2>
                <p className="mt-5 max-w-[42ch] text-body-lg text-white/80">{tr(c.vantaggiTesto)}</p>
                <ButtonLink to={c.crea} variant="primary" size="lg" className="mt-8" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
                  {tr(c.ctaLabel)}
                </ButtonLink>
              </div>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {c.vantaggi.map(({ icona: IconaVantaggio, titolo, testo }) => (
                  <li key={titolo} className="rounded-[22px] bg-white/[0.07] p-5 ring-1 ring-white/10">
                    <span className="flex size-11 items-center justify-center rounded-pill bg-yellow-500 text-ink">
                      <IconaVantaggio size={20} strokeWidth={2.3} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-body-lg font-semibold">{tr(titolo)}</h3>
                    <p className="mt-1.5 text-body leading-relaxed text-white/75">{tr(testo)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- dove si usa -- */}
      <section className="bg-canvas-soft py-16 lg:py-24">
        <div className="container-site">
          <h2 className="text-display-section text-ink">{tr(c.usiTitolo)}</h2>
          <ul className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {c.usi.map((u) => (
              <li key={u} className="flex items-start gap-3 rounded-[22px] bg-surface p-5 text-body-lg text-ink ring-1 ring-line">
                <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                  <Check size={12} strokeWidth={3} />
                </span>
                {tr(u)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* -------------------------------------------- domande frequenti -- */}
      <Section title={c.faqTitolo}>
        <Accordion items={c.faq.map((f) => ({ question: tr(f.question), answer: tr(f.answer) }))} defaultOpen={0} />
      </Section>

      {/* -------------------------------------------------------- cta -- */}
      <section className="pb-16 lg:pb-24">
        <div className="container-site">
          <div className="flex flex-col items-start gap-8 rounded-panel bg-yellow-500 px-6 py-12 md:px-12 lg:flex-row lg:items-center lg:justify-between lg:py-14">
            <div>
              <h2 className="font-display-wise text-[40px] leading-[0.92] text-ink uppercase lg:text-[56px]">{tr(c.finaleTitolo)}</h2>
              <p className="mt-4 max-w-[46ch] text-body-lg text-ink">{tr(c.finaleTesto)}</p>
            </div>
            <ButtonLink to={c.crea} variant="dark" size="lg" className="shrink-0" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr(c.ctaLabel)}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}

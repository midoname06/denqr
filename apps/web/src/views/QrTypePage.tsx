'use client';

import { notFound, redirect } from 'next/navigation';
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  FileText,
  Globe,
  Heart,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  Music,
  Navigation,
  Phone,
  Play,
  RefreshCw,
  Share2,
  ShieldCheck,
  Smartphone,
  Star,
  Type,
  Upload,
  Users,
  Video,
  Wifi,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { HeroMenu } from '@/components/site/HeroMenu';
import { HeroWifi } from '@/components/site/HeroWifi';
import { FeatureBento } from '@/components/site/FeatureBento';
import {
  AnalyticsBand,
  CtaBand,
  Section,
  StepsRow,
  TypeChipRow,
  UseCaseGrid,
} from '@/components/site/Sections';
import { QrBuilder } from '@/components/qr/QrBuilder';
import { VCardBuilder } from '@/components/qr/VCardBuilder';
import { MultiLinkBuilder } from '@/components/qr/MultiLinkBuilder';
import { MenuBuilder } from '@/components/qr/MenuBuilder';
import { QrPreview } from '@/components/qr/QrPreview';
import { SLUG_ALIASES, getQrType } from '@/mock/qrTypes';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { getPageContent, sottotitoloHero } from '@/mock/pageContent';
import { DASHBOARD_TOTALS, DEVICES, SCANS_30D } from '@/mock/analytics';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { paginaTradotta, percorsoInLingua } from '@/i18n/lingue';
import Link from '@/components/i18n/Link';
import { COLLEGAMENTI_TIPI } from '@/content/collegamenti';
import type { Faq } from '@/content/faqTipi';
import type { PaginaFile } from '@/content/pagineFile';
import { Accordion } from '@/components/ui/Accordion';
import { VotaStrumento } from '@/components/qr/VotaStrumento';
import { eStrumentoValutabile, type RiepilogoValutazione } from '@qrv/core';

/**
 * Foto dell'hero per categoria (`mock/qrTypes.ts`): una per `base`, `social`,
 * `business`, `media` — non una per tipo, altrimenti sarebbero 26 scatti.
 * Tutte Higgsfield, sfondo tolto, senza alcun testo inciso (il sito diventerà
 * multilingua): il QR che si vede nelle foto è un pattern generico stampato
 * su carta, non testo, e non ha nulla a che fare col vero payload del tipo.
 */
const HERO_BY_CATEGORY: Record<
  QrTypeDefinition['category'],
  {
    src: string;
    w: number;
    h: number;
    alt: string;
    cards: { icon: LucideIcon; label: string; position: string }[];
  }
> = {
  base: {
    src: '/page-hero/foto-base.webp',
    w: 960,
    h: 1200,
    alt: 'Una donna inquadra qualcosa con lo smartphone',
    cards: [
      { icon: Zap, label: 'Scansione istantanea', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Nessuna app richiesta', position: 'bottom-[10%] -right-2 lg:-right-8' },
    ],
  },
  social: {
    src: '/page-hero/foto-social.webp',
    w: 960,
    h: 1200,
    alt: 'Una ragazza ride guardando lo smartphone',
    cards: [
      { icon: Share2, label: 'Condividi ovunque', position: 'top-[8%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Funziona su ogni telefono', position: 'bottom-[14%] -right-2 lg:-right-8' },
    ],
  },
  business: {
    src: '/page-hero/foto-business.webp',
    w: 960,
    h: 1200,
    alt: 'Un uomo in giacca mostra un biglietto da visita',
    cards: [
      { icon: RefreshCw, label: 'Sempre aggiornabile', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Condividi in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  media: {
    src: '/page-hero/foto-media.webp',
    w: 960,
    h: 1200,
    alt: 'Una ragazza con le cuffie guarda un video sullo smartphone',
    cards: [
      { icon: Upload, label: 'Carica in sicurezza', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: ShieldCheck, label: 'Sempre sotto controllo', position: 'bottom-[10%] -right-2 lg:-right-8' },
    ],
  },
};

/** Foto dedicate per i tipi che meritano una scena propria, sopra quella
    della categoria (stesso stile: studio grigio-salvia, tocco lime). */
const HERO_BY_SLUG: Partial<Record<string, (typeof HERO_BY_CATEGORY)[QrTypeDefinition['category']]>> = {
  menu: {
    src: '/page-hero/foto-menu.webp',
    w: 960,
    h: 1200,
    alt: 'Uno chef sorridente mostra un cartoncino con il QR del menu',
    cards: [
      { icon: RefreshCw, label: 'Menu sempre aggiornato', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Nessuna app richiesta', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  youtube: {
    src: '/page-hero/foto-youtube.webp',
    w: 960,
    h: 1200,
    alt: 'Una ragazza tiene lo smartphone in orizzontale per guardare un video',
    cards: [
      { icon: Play, label: 'Video in un attimo', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Più iscritti al canale', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  sms: {
    src: '/page-hero/foto-sms.webp',
    w: 960,
    h: 1200,
    alt: 'Un ragazzo sorride mentre scrive un messaggio sul telefono',
    cards: [
      { icon: MessageSquare, label: 'Messaggio già scritto', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Nessuna app richiesta', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  posizione: {
    src: '/page-hero/foto-posizione.webp',
    w: 960,
    h: 1200,
    alt: 'Una ragazza con lo zaino tiene il telefono e indica la strada',
    cards: [
      { icon: MapPin, label: 'Il punto esatto sulla mappa', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Navigation, label: 'Indicazioni in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  'sito-web': {
    src: '/page-hero/foto-sito-web.webp',
    w: 960,
    h: 1200,
    alt: 'Una donna bionda sorride con un portatile in mano',
    cards: [
      { icon: Globe, label: 'Il tuo sito in un tocco', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Zap, label: 'Si apre senza digitare', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  wifi: {
    src: '/page-hero/foto-wifi.webp',
    w: 960,
    h: 1200,
    alt: 'Un ragazzo con telefono e router in mano',
    cards: [
      { icon: Wifi, label: 'Connessione immediata', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: ShieldCheck, label: 'Niente password da digitare', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  email: {
    src: '/page-hero/foto-email.webp',
    w: 960,
    h: 1200,
    alt: 'Una professionista scrive sul portatile',
    cards: [
      { icon: Mail, label: 'Email già pronta', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Zap, label: 'Un tocco e scrivi', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  telefono: {
    src: '/page-hero/foto-telefono.webp',
    w: 960,
    h: 1200,
    alt: 'Una ragazza sorride al telefono',
    cards: [
      { icon: Phone, label: 'Chiama con un tocco', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Nessuna app richiesta', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  video: {
    src: '/page-hero/foto-video.webp',
    w: 960,
    h: 1200,
    alt: 'Un ragazzo guarda lo schermo di una videocamera',
    cards: [
      { icon: Video, label: 'Guarda subito il video', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Condividi ovunque', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  file: {
    src: '/page-hero/foto-file.webp',
    w: 960,
    h: 1200,
    alt: 'Una donna con un documento e un tablet',
    cards: [
      { icon: FileText, label: 'Documenti a portata di mano', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: RefreshCw, label: 'Aggiornabile quando vuoi', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  evento: {
    src: '/page-hero/foto-evento.webp',
    w: 960,
    h: 1200,
    alt: 'Una donna festeggia con un invito in mano',
    cards: [
      { icon: CalendarDays, label: 'Aggiungi al calendario', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Invita in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  musica: {
    src: '/page-hero/foto-musica.webp',
    w: 960,
    h: 1200,
    alt: 'Una ragazza con le cuffie ascolta musica sul telefono',
    cards: [
      { icon: Music, label: 'Ascolta subito', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Condividi la tua musica', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  instagram: {
    src: '/page-hero/foto-instagram.webp',
    w: 960,
    h: 1200,
    alt: 'Una ragazza sorride guardando il telefono',
    cards: [
      { icon: Heart, label: 'Più follower', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Il tuo profilo in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  facebook: {
    src: '/page-hero/foto-facebook.webp',
    w: 960,
    h: 1200,
    alt: 'Un uomo mostra il telefono col pollice alzato',
    cards: [
      { icon: Users, label: 'Più persone sulla tua pagina', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Condividi ovunque', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  testo: {
    src: '/page-hero/foto-testo.webp',
    w: 960,
    h: 1200,
    alt: 'Un ragazzo scrive su un taccuino',
    cards: [
      { icon: Type, label: 'Il tuo messaggio', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Zap, label: 'Si legge subito', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  tiktok: {
    src: '/page-hero/foto-tiktok.webp',
    w: 960,
    h: 1200,
    alt: 'Un ragazzo ride guardando il telefono',
    cards: [
      { icon: Play, label: 'Più visualizzazioni', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Il tuo profilo in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  pinterest: {
    src: '/page-hero/foto-pinterest.webp',
    w: 960,
    h: 1200,
    alt: 'Una donna mostra una tavolozza di colori',
    cards: [
      { icon: Heart, label: 'Più ispirazione', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Salva e condividi', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  linkedin: {
    src: '/page-hero/foto-linkedin.webp',
    w: 960,
    h: 1200,
    alt: 'Un professionista in giacca a braccia conserte',
    cards: [
      { icon: Users, label: 'La tua rete professionale', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Il tuo profilo in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  'x-twitter': {
    src: '/page-hero/foto-x-twitter.webp',
    w: 960,
    h: 1200,
    alt: 'Un ragazzo scrive sul telefono sorridendo',
    cards: [
      { icon: Share2, label: 'Condividi il tuo profilo', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Zap, label: 'Segui in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  'google-form': {
    src: '/page-hero/foto-google-form.webp',
    w: 960,
    h: 1200,
    alt: 'Una donna con una cartellina e un modulo',
    cards: [
      { icon: ClipboardList, label: 'Moduli in un tocco', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Compila dal telefono', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  'smart-url': {
    src: '/page-hero/foto-smart-url.webp',
    w: 960,
    h: 1200,
    alt: 'Una professionista indica due direzioni col telefono',
    cards: [
      { icon: Link2, label: 'Un QR, più destinazioni', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: RefreshCw, label: 'Cambia quando vuoi', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  recensioni: {
    src: '/page-hero/foto-recensioni.webp',
    w: 960,
    h: 1200,
    alt: 'Un negoziante con il grembiule alza il pollice, con un QR nel taschino',
    cards: [
      { icon: Star, label: 'Più recensioni a 5 stelle', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Zap, label: 'Lasciala in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
};

/**
 * QrTypePage — template unico delle pagine "/genera/:slug".
 * Struttura, spaziature e componenti sono quelli dei mockup; i contenuti
 * arrivano da `mock/pageContent.ts` (uno per tipo di QR Code).
 *
 * Client Component (come le altre pagine): riceve buttons/icone Lucide come
 * dati per i componenti figli, che non attraversano il confine RSC come
 * props di un Server Component. Lo slug arriva come prop semplice dal thin
 * wrapper server `app/(site)/genera/[slug]/page.tsx`. `notFound()` funziona
 * comunque, perché il render iniziale avviene comunque lato server.
 */
/**
 * `faq`: domande frequenti del tipo (in italiano; la pagina le traduce).
 * `valutazione`: media e voti del riquadro "vota questo generatore" (dal server).
 * `variante`: pagina con indirizzo e testi propri sopra il generatore di un altro tipo
 * (/genera/pdf e /genera/immagine usano quello di File, `content/pagineFile.ts`).
 */
export function QrTypePage({ slug, faq, variante, valutazione }: { slug: string; faq?: Faq[]; variante?: PaginaFile & { slug: string }; valutazione?: RiepilogoValutazione }) {
  const tr = useT();
  const lingua = useLingua();
  // Vecchi slug (es. "immagine", "pdf") → tipo più generico ("file").
  if (SLUG_ALIASES[slug]) redirect(percorsoInLingua(`/genera/${SLUG_ALIASES[slug]}`, lingua));

  const type = getQrType(slug);
  const base = getPageContent(slug);

  if (!type || !base) notFound();

  const content = variante
    ? { ...base, heroTitle: variante.heroTitle, heroAccent: variante.heroAccent, heroSubtitle: variante.heroSubtitle, descrizioneTipo: undefined }
    : base;
  const nomeQr = variante ? tr(variante.nome) : `QR ${tr(type.name)}`;

  const hero = HERO_BY_SLUG[slug] ?? HERO_BY_CATEGORY[type.category];
  /* Chiave dei voti: la pagina stessa (/genera/pdf ha voti suoi, non quelli di File). */
  const strumento = variante?.slug ?? type.slug;

  return (
    <>
      {/* Hero fotografica, stessa taglia di quella della home: cambiano solo
          testo (per tipo, da `pageContent.ts`) e foto (per categoria — 26
          scatti diversi non erano gestibili, quattro sì). */}
      {type.id === 'menu' ? (
        /* Il menu digitale ha una hero tutta sua: foglie, telefono col menu
           vero e card, tutto in HTML (niente testo dentro le immagini). */
        <HeroMenu
          breadcrumb={[
            { label: tr('Home'), to: '/' },
            { label: `QR ${tr(type.name)}` },
          ]}
          title={tr(content.heroTitle)}
          titleAccent={tr(content.heroAccent)}
          lead={sottotitoloHero(content, tr)}
          ctaPrimary={{ label: tr("Crea il tuo QR {v}", { v: tr(type.name) }), to: '#builder' }}
          trust={['Attivazione rapida', 'Nessun costo nascosto', 'Sempre aggiornato']}
        />
      ) : type.id === 'wifi' ? (
        /* Stessa altezza delle altre hero: foto, QR WiFi vero in una card di vetro e tre card. */
        <HeroWifi
          breadcrumb={[
            { label: tr('Home'), to: '/' },
            { label: `QR ${tr(type.name)}` },
          ]}
          title={tr(content.heroTitle)}
          titleAccent={tr(content.heroAccent)}
          lead={sottotitoloHero(content, tr)}
          ctaPrimary={{ label: tr("Crea il tuo QR {v}", { v: tr(type.name) }), to: '#builder' }}
        />
      ) : (
        <PageHero
          breadcrumb={[
            { label: tr('Home'), to: '/' },
            { label: nomeQr },
          ]}
          badge={variante ? tr(variante.badge) : nomeQr}
          title={tr(content.heroTitle)}
          titleAccent={tr(content.heroAccent)}
          lead={sottotitoloHero(content, tr)}
          ctaPrimary={{ label: variante ? tr('Crea il tuo {nome}', { nome: tr(variante.nome) }) : tr("Crea il tuo QR {v}", { v: tr(type.name) }), to: '#builder' }}
          photoSrc={hero.src}
          photoW={hero.w}
          photoH={hero.h}
          photoAlt={hero.alt}
          cards={hero.cards}
          qr={{ payload: `https://denqr.com/genera/${variante?.slug ?? type.slug}`, label: 'Inquadralo con il telefono' }}
        />
      )}

      {/* Presente e fissa (sticky) in ogni pagina tipo, non solo dove
          `showChipRow` era esplicitamente true. */}
      <TypeChipRow activeSlug={type.slug} />

      <section id="builder" className="scroll-mt-24 pt-5 pb-12 lg:pt-6 lg:pb-14">
        <div className="container-site">
          {/* La vCard ha un builder suo: il prodotto è la pagina-biglietto
              che si apre scansionando, non il disegno del codice, quindi il
              modello della card si sceglie per primo e i dati vengono dopo. */}
          {type.id === 'vcard' ? (
            <VCardBuilder type={type} />
          ) : type.id === 'multilink' ? (
            /* La pagina-link ha un Passo 1 tutto suo: si costruisce una
               pagina, non si compila un campo. */
            <MultiLinkBuilder type={type} />
          ) : type.id === 'menu' ? (
            /* Il menu digitale: sezioni e piatti, anteprima del telefono. */
            <MenuBuilder type={type} />
          ) : (
            <QrBuilder
              type={type}
              formTitle={content.descrizioneTipo ? tr('Genera il tuo QR {tipo}', { tipo: tr(type.name) }) : content.formTitle}
              formSubtitle={content.formSubtitle}
              previewCaption={content.previewCaption}
              customizerTitle="Personalizza il tuo QR Code"
            />
          )}
        </div>
      </section>

      <Section title={tr(content.featuresTitle)} tone="canvas">
        <FeatureBento features={content.features} />
      </Section>

      {content.steps && (
        <Section title={tr(content.stepsTitle) ?? tr("Come funziona?")}>
          <StepsRow steps={content.steps} />
        </Section>
      )}

      {content.useCases && (
        <Section title={tr(content.useCasesTitle) ?? tr("Dove puoi usarlo")} tone="canvas">
          <UseCaseGrid items={content.useCases} columns={4} />
        </Section>
      )}

      {content.showAnalytics && (
        <Section>
          <AnalyticsBand
            title={
              <>
                {tr(content.analyticsTitle)}
                {content.analyticsAccent && (
                  <span className="text-yellow-600">{tr(content.analyticsAccent)}</span>
                )}
              </>
            }
            description={tr(content.analyticsDescription)}
            ctaLabel={tr("Scopri i vantaggi")}
            series={SCANS_30D}
            devices={DEVICES}
            totals={DASHBOARD_TOTALS}
          />
        </Section>
      )}

      {/* Domande frequenti del tipo (`content/faqTipi.ts`), scritte in
          italiano e tradotte con i dizionari come il resto della pagina. */}
      {faq && faq.length > 0 && (
        <Section title={variante ? tr('Domande frequenti sul {nome}', { nome: tr(variante.nome) }) : tr('Domande frequenti sul QR Code {tipo}', { tipo: tr(type.name) })}>
          <Accordion items={faq.map((f) => ({ question: tr(f.question), answer: tr(f.answer) }))} defaultOpen={0} />
        </Section>
      )}

      {/* "Vota questo generatore": voti veri, media visibile e nei dati strutturati (`lib/valutazioni.ts`). */}
      {eStrumentoValutabile(strumento) && <VotaStrumento strumento={strumento} iniziale={valutazione} />}

      <Approfondisci slug={type.slug} escludi={variante ? `/genera/${variante.slug}` : undefined} />

      <CtaBand
        title={tr(content.ctaTitle)}
        accent={tr(content.ctaAccent)}
        description={tr(content.ctaDescription)}
        cta={{ label: content.ctaLabel, to: '#builder' }}
        visual={
          <div className="rounded-panel bg-white p-4">
            <QrPreview payload={`${type.id}-cta`} size={124} />
          </div>
        }
      />
    </>
  );
}

/** "Approfondisci": due-quattro pagine affini, solo quelle che esistono in questa lingua. */
function Approfondisci({ slug, escludi }: { slug: string; escludi?: string }) {
  const tr = useT();
  const lingua = useLingua();
  const voci = (COLLEGAMENTI_TIPI[slug] ?? []).filter((c) => c.path !== escludi && paginaTradotta(c.path, lingua)).slice(0, 4);
  if (voci.length < 2) return null;
  return (
    <section aria-labelledby="approfondisci" className="container-site pb-12 lg:pb-16">
      <h2 id="approfondisci" className="text-[22px] font-extrabold tracking-[-0.01em] text-ink">{tr("Approfondisci")}</h2>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {voci.map((c) => (
          <li key={c.path}>
            <Link
              href={c.path}
              className="group flex h-full items-center justify-between gap-3 rounded-card border border-line bg-surface px-5 py-4 text-body font-semibold text-ink transition-colors hover:border-ink"
            >
              <span>{tr(c.testo)}</span>
              <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

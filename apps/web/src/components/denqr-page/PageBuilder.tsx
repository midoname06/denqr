'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowRight, Calendar, Facebook, Instagram, Linkedin, MessageCircle, Music2, Youtube, Check, Copy, CopyPlus, Download, ExternalLink, Eye, FileDown, Globe, GripVertical,
  ImagePlus, Link2, Loader2, Mail, MapPin, Monitor, Palette, Phone, Plus, Share2, Smartphone, Trash2, UserRound,
  UtensilsCrossed, X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  PAGE_BLOCK_INFO, PAGE_BLOCK_KINDS, PAGE_BUTTON_STYLES, PAGE_FONTS, PAGE_SOCIAL_INFO, PAGE_SOCIALS,
  PAGE_SPACINGS, PAGE_TEMPLATE_PRESETS, PAGE_TEMPLATES, erroreSlugPagina, normalizzaSlugPagina, pageBlockHref,
  type DenqrPageData, type PageBlock, type PageBlockKind, type PageButtonStyle, type PageFont,
  type PageSocial, type PageSpacing, type PageTemplate,
} from '@qrv/core';
import { QR_TYPES_BY_ID } from '@/mock/qrTypes';
import { useQrBuilder } from '@/hooks/useQrBuilder';
import { useSession } from '@/hooks/useSession';
import { Card } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { Input, Textarea } from '@/components/ui/Field';
import { CampoTelefono } from '@/components/qr/CampoTelefono';
import { QrPreview } from '@/components/qr/QrPreview';
import { QrCustomizer } from '@/components/qr/QrCustomizer';
import { FunzionePremiumDialog, type FunzioneBloccata } from '@/components/qr/FunzionePremiumDialog';
import { uploadImmagine } from '@/services/filesService';
import { changeQrDestination, controllaSlugPagina, impostaSlugPagina } from '@/services/qrCodesService';
import { downloadQr, type DownloadFormat, type GeneratedQr } from '@/services/qrService';
import type { QrDesign } from '@/types/qr';
import { friendlyError } from '@/lib/api';
import { ScorriOrizzontale } from '@/components/ui/ScorriOrizzontale';
import { cn } from '@/utils/cn';
import { PagePreview } from './PagePreview';
import { useLingua, useT } from '@/i18n/Traduzioni';

const nuovoId = () => `b-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Le sezioni dell'editor, nell'ordine del percorso: modello → … → aspetto. */
const SEZIONI = [
  { id: 'modello', label: 'Modello' },
  { id: 'profilo', label: 'Profilo' },
  { id: 'link', label: 'Pulsanti e link' },
  { id: 'social', label: 'Social' },
  { id: 'contatti', label: 'Contatti' },
  { id: 'aspetto', label: 'Aspetto' },
] as const;
type SezioneId = (typeof SEZIONI)[number]['id'];

const ICONA_BLOCCO: Record<PageBlockKind, LucideIcon> = {
  website: Globe,
  booking: Calendar,
  whatsapp: MessageCircle,
  call: Phone,
  email: Mail,
  instagram: Instagram,
  facebook: Facebook,
  tiktok: Music2,
  youtube: Youtube,
  linkedin: Linkedin,
  location: MapPin,
  menu: UtensilsCrossed,
  file: FileDown,
  custom: Link2,
};

const STILE_LABEL: Record<PageButtonStyle, string> = { pieno: 'Pieno', outline: 'Outline', soft: 'Soft', minimal: 'Minimal' };
const FONT_LABEL: Record<PageFont, { nome: string; famiglia: string }> = {
  moderno: { nome: 'Moderno', famiglia: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif" },
  deciso: { nome: 'Deciso', famiglia: "'Arial Narrow', 'Roboto Condensed', Arial, sans-serif" },
  elegante: { nome: 'Elegante', famiglia: "'Iowan Old Style', Palatino, Georgia, serif" },
  arrotondato: { nome: 'Arrotondato', famiglia: "ui-rounded, 'SF Pro Rounded', 'Avenir Next', Nunito, sans-serif" },
};
const SPAZIO_LABEL: Record<PageSpacing, string> = { compatta: 'Compatta', normale: 'Normale', ampia: 'Ampia' };

/** Pagina d'esempio con cui parte il builder: si vede subito com'è il risultato. */
const ESEMPIO: Partial<DenqrPageData> = {
  template: 'professional',
  ...PAGE_TEMPLATE_PRESETS.professional.aspetto,
  name: '',
  blocks: [
    { id: 'b-prenota', kind: 'booking', label: '', value: '', enabled: true },
    { id: 'b-wa', kind: 'whatsapp', label: '', value: '', enabled: true },
    { id: 'b-sito', kind: 'website', label: '', value: '', enabled: true },
  ],
  saveContact: true,
  socials: {},
};

/**
 * PageBuilder — il mini page-builder di DenQr Page.
 *
 * A sinistra l'editor diviso in sezioni (modello, profilo, pulsanti, social,
 * contatti, aspetto), a destra l'anteprima live nel telefono o nel browser:
 * è la stessa funzione che disegna la pagina pubblica. "Pubblica" crea il
 * QR dinamico; in modifica (`qrId`) si salva sul QR già stampato.
 */
export function PageBuilder({
  qrId,
  datiSalvati,
  qrSalvato,
  slugSalvato,
}: {
  qrId?: string;
  /** In modifica: il nome di pagina già scelto (`denqr.com/p/<nome>`). */
  slugSalvato?: string | null;
  datiSalvati?: Partial<DenqrPageData>;
  /** In modifica: il QR già creato, per il riquadro "Il QR della tua pagina". */
  qrSalvato?: GeneratedQr;
}) {
  const tr = useT();
  /* Lingua dell'account: è quella in cui escono le scritte fisse della pagina pubblica. */
  const lingua = useLingua();
  const type = QR_TYPES_BY_ID.get('denqrpage')!;
  const builder = useQrBuilder(type);
  const { me } = useSession({ redirect: false });
  const pianoConPagina = (me?.entitlements?.features as { denqr_page?: boolean } | undefined)?.denqr_page === true;
  const quotaPagine = me?.entitlements?.quotas?.denqr_page;
  const nomePiano = me?.entitlements?.planName ?? 'attuale';
  const modifica = Boolean(qrId);

  const [sezione, setSezione] = useState<SezioneId>(modifica ? 'profilo' : 'modello');
  const [vista, setVista] = useState<'mobile' | 'desktop'>('mobile');
  const [anteprimaAperta, setAnteprimaAperta] = useState(false);
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);
  const [caricando, setCaricando] = useState<string | null>(null);
  const [erroreFoto, setErroreFoto] = useState<string | null>(null);
  const [aggiungi, setAggiungi] = useState(false);
  const [aperto, setAperto] = useState<string | null>(null);
  const [salvataggio, setSalvataggio] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [erroreSalva, setErroreSalva] = useState<string | null>(null);
  const [pubblicato, setPubblicato] = useState<GeneratedQr | null>(qrSalvato ?? null);
  const seminato = useRef(false);

  /* Nome della pagina per denqr.com/p/<nome>. Finché l'utente non lo tocca
     segue il nome scritto nel profilo. */
  const [slug, setSlug] = useState(slugSalvato ?? '');
  const [slugToccato, setSlugToccato] = useState(Boolean(slugSalvato));
  const [slugAttivo, setSlugAttivo] = useState<string | null>(slugSalvato ?? null);
  const [statoSlug, setStatoSlug] = useState<{ stato: 'vuoto' | 'controllo' | 'libero' | 'occupato'; messaggio: string | null }>({ stato: 'vuoto', messaggio: null });
  /** Id del QR già creato: dopo la prima pubblicazione si salva su quello. */
  const idQr = qrId ?? pubblicato?.id;

  /* All'avvio: in modifica i dati salvati, altrimenti la pagina d'esempio
     (solo se la bozza della scheda è vuota). */
  useEffect(() => {
    if (seminato.current) return;
    seminato.current = true;
    const base = datiSalvati ?? (builder.data.blocks ? null : ESEMPIO);
    if (base) for (const [k, v] of Object.entries(base)) builder.setField(k, v);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montaggio
  }, [datiSalvati]);

  useEffect(() => {
    if (slugSalvato === undefined) return;
    setSlug(slugSalvato ?? '');
    setSlugAttivo(slugSalvato ?? null);
    setSlugToccato(Boolean(slugSalvato));
  }, [slugSalvato]);

  useEffect(() => {
    if (!qrSalvato) return;
    setPubblicato(qrSalvato);
    builder.updateDesign(qrSalvato.design);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo quando arriva il QR salvato
  }, [qrSalvato]);

  const testo = (k: keyof DenqrPageData) => (typeof builder.data[k] === 'string' ? (builder.data[k] as string) : '');
  const set = (k: keyof DenqrPageData, v: unknown) => builder.setField(k, v);
  const blocchi = (builder.data.blocks as PageBlock[] | undefined) ?? [];
  const setBlocchi = (v: PageBlock[]) => set('blocks', v);
  const socials = (builder.data.socials as Partial<Record<PageSocial, string>> | undefined) ?? {};
  const template = (testo('template') || 'minimal') as PageTemplate;

  useEffect(() => {
    if (!slugToccato) setSlug(normalizzaSlugPagina(testo('name')));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- segue solo il nome
  }, [builder.data.name, slugToccato]);

  /* Disponibilità del nome, con una piccola attesa mentre si scrive. */
  useEffect(() => {
    if (!slug) return setStatoSlug({ stato: 'vuoto', messaggio: null });
    const errore = erroreSlugPagina(slug);
    if (errore) return setStatoSlug({ stato: 'occupato', messaggio: errore });
    if (slug === slugAttivo) return setStatoSlug({ stato: 'libero', messaggio: null });
    if (!me) return setStatoSlug({ stato: 'vuoto', messaggio: null });
    setStatoSlug({ stato: 'controllo', messaggio: null });
    let annullato = false;
    const t = setTimeout(() => {
      controllaSlugPagina(slug, idQr)
        .then((r) => !annullato && setStatoSlug({ stato: r.available ? 'libero' : 'occupato', messaggio: r.reason }))
        .catch(() => !annullato && setStatoSlug({ stato: 'vuoto', messaggio: null }));
    }, 400);
    return () => {
      annullato = true;
      clearTimeout(t);
    };
  }, [slug, slugAttivo, me, idQr]);
  const preset = PAGE_TEMPLATE_PRESETS[template].aspetto;

  const dati: DenqrPageData = useMemo(
    () => ({
      template,
      name: testo('name'),
      role: testo('role'),
      bio: testo('bio'),
      business: testo('business'),
      username: testo('username'),
      avatar: testo('avatar'),
      cover: testo('cover'),
      blocks: blocchi.map((b) => ({
        ...b,
        /* In anteprima un pulsante ancora vuoto si vede lo stesso, così si
           capisce dove andrà; nella pagina vera i vuoti spariscono. */
        value: b.value?.trim() ? b.value : PAGE_BLOCK_INFO[b.kind].segnaposto,
      })),
      phone: testo('phone'),
      email: testo('email'),
      whatsapp: testo('whatsapp'),
      address: testo('address'),
      website: testo('website'),
      saveContact: builder.data.saveContact !== false,
      socials,
      accentColor: testo('accentColor'),
      bgColor: testo('bgColor'),
      textColor: testo('textColor'),
      buttonColor: testo('buttonColor'),
      buttonStyle: (testo('buttonStyle') || preset.buttonStyle) as PageButtonStyle,
      font: (testo('font') || preset.font) as PageFont,
      spacing: (testo('spacing') || preset.spacing) as PageSpacing,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dipende da tutto builder.data
    [builder.data],
  );

  /* ------------------------------------------------------------ foto -- */
  const carica = async (file: File, campo: 'avatar' | 'cover') => {
    setErroreFoto(null);
    setCaricando(campo);
    try {
      const salvata = await uploadImmagine(file);
      set(campo, salvata.url);
    } catch (e) {
      setErroreFoto(friendlyError(e, 'Caricamento non riuscito.'));
    } finally {
      setCaricando(null);
    }
  };

  /* -------------------------------------------------------- blocchi -- */
  const aggiorna = (id: string, patch: Partial<PageBlock>) => setBlocchi(blocchi.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const aggiungiBlocco = (kind: PageBlockKind) => {
    const b: PageBlock = { id: nuovoId(), kind, label: '', value: '', enabled: true };
    setBlocchi([...blocchi, b]);
    setAperto(b.id!);
    setAggiungi(false);
  };
  const duplica = (id: string) => {
    const i = blocchi.findIndex((b) => b.id === id);
    if (i < 0) return;
    const copia = { ...blocchi[i]!, id: nuovoId() };
    setBlocchi([...blocchi.slice(0, i + 1), copia, ...blocchi.slice(i + 1)]);
  };

  const applicaModello = (t: PageTemplate) => {
    set('template', t);
    for (const [k, v] of Object.entries(PAGE_TEMPLATE_PRESETS[t].aspetto)) set(k as keyof DenqrPageData, v);
  };

  const tema = chiaro(testo('bgColor') || preset.bgColor) ? 'chiaro' : 'scuro';
  const cambiaTema = (t: 'chiaro' | 'scuro') => {
    if (t === tema) return;
    if (t === 'scuro') {
      set('bgColor', '#0E0F0C');
      set('textColor', '#FFFFFF');
      if (!chiaro(testo('buttonColor') || preset.buttonColor)) set('buttonColor', '#9FE870');
      if (!chiaro(testo('accentColor') || preset.accentColor)) set('accentColor', '#9FE870');
    } else {
      set('bgColor', '#FFFFFF');
      set('textColor', '#0E0F0C');
      if (chiaro(testo('buttonColor') || preset.buttonColor)) set('buttonColor', '#163300');
      if (chiaro(testo('accentColor') || preset.accentColor)) set('accentColor', '#163300');
    }
  };

  /* ------------------------------------------------- pubblica/salva -- */
  const payload = () => {
    const { mode: _m, ...resto } = builder.data as Record<string, unknown>;
    return { ...resto, blocks: blocchi.filter((b) => b.value?.trim()) };
  };

  const pubblica = async () => {
    if (!testo('name').trim()) {
      setSezione('profilo');
      setErroreSalva('Inserisci il nome: è il titolo della pagina.');
      return;
    }
    setErroreSalva(null);
    if (!pianoConPagina) {
      setBloccata({
        titolo: 'DenQr Page',
        testo: 'La DenQr Page è inclusa nei piani Starter e Pro. Puoi prepararla e vederla in anteprima; per pubblicarla e collegarla al QR passa a un piano.',
        motivo: 'piano',
      });
      return;
    }
    /* Limite di pagine del piano (Starter 5, Pro 10): vale solo per una pagina nuova, una già pubblicata si salva sempre. */
    if (!idQr && quotaPagine?.exceeded && quotaPagine.limit !== null) {
      const n = quotaPagine.limit;
      setBloccata({
        titolo: 'Hai raggiunto il limite di pagine',
        testo: tr("Il piano {v1} include {v2} DenQr Page e le stai già usando tutte. Puoi archiviare una pagina che non ti serve{v3}.", { v1: nomePiano, v2: n, v3: n < 10 ? tr(' oppure passare a Pro, che ne include 10') : '' }),
        motivo: 'piano',
      });
      return;
    }
    if (slug && statoSlug.stato === 'occupato') {
      setErroreSalva(tr('Il link denqr.com/p/{slug} non è disponibile: scegli un altro nome o lascia il campo vuoto.', { slug }));
      return;
    }
    /* Il nome di pagina si salva dopo il contenuto: se non va a buon fine la
       pagina resta comunque online sul link del QR. */
    const salvaSlug = async (id: string) => {
      const voluto = slug || null;
      if (voluto === slugAttivo) return;
      try {
        const r = await impostaSlugPagina(id, voluto);
        setSlugAttivo(r.pageSlug ?? null);
      } catch (e) {
        setErroreSalva(tr('La pagina è salvata, ma il link denqr.com/p/{slug} no: {motivo}', { slug, motivo: tr(friendlyError(e, 'riprova.')) }));
      }
    };
    if (idQr) {
      setSalvataggio('loading');
      try {
        await changeQrDestination(idQr, payload());
        await salvaSlug(idQr);
        setSalvataggio('ok');
      } catch (e) {
        setSalvataggio('error');
        setErroreSalva(friendlyError(e, 'Salvataggio non riuscito.'));
      }
      return;
    }
    const qr = await builder.generate();
    if (qr) {
      setPubblicato(qr);
      await salvaSlug(qr.id);
      requestAnimationFrame(() => document.getElementById('pagina-online')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  const errore = erroreSalva ?? (builder.status === 'error' ? builder.error : null);

  /* ----------------------------------------------------------- vista -- */
  return (
    <>
      {pubblicato && (
        <PaginaOnline
          qr={pubblicato}
          design={builder.design}
          onDesign={builder.updateDesign}
          modifica={modifica}
          link={slugAttivo && typeof window !== 'undefined' ? `${window.location.origin}/p/${slugAttivo}` : pubblicato.shortUrl}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]">
        {/* ------------------------------------------------ editor -- */}
        <div className="min-w-0 space-y-4">
          <ScorriOrizzontale as="nav" aria-label={tr("Sezioni dell'editor")} className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {SEZIONI.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSezione(s.id)}
                aria-current={sezione === s.id ? 'step' : undefined}
                className={cn(
                  'flex min-h-10 shrink-0 items-center gap-2 rounded-pill border px-3.5 text-body font-semibold transition-colors',
                  sezione === s.id ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-ink hover:border-ink',
                )}
              >
                <span className={cn('flex size-5 items-center justify-center rounded-pill text-caption font-bold', sezione === s.id ? 'bg-yellow-500 text-ink' : 'bg-canvas-soft text-ink')}>
                  {i + 1}
                </span>
                {tr(s.label)}
              </button>
            ))}
          </ScorriOrizzontale>

          <Card padding="none" className="p-5 md:p-7">
            {sezione === 'modello' && (
              <Sezione titolo={tr("Scegli un modello")} testo={tr("Parti da uno stile e poi cambia colori, font e pulsanti quando vuoi.")}>
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {PAGE_TEMPLATES.map((t) => (
                    <li key={t}>
                      <ModelloCard id={t} attivo={template === t} onClick={() => applicaModello(t)} />
                    </li>
                  ))}
                </ul>
              </Sezione>
            )}

            {sezione === 'profilo' && (
              <Sezione titolo={tr("Profilo")} testo={tr("Chi sei e cosa fai: è la prima cosa che vede chi inquadra il QR.")}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
                  <FotoCampo etichetta={tr("Foto o logo")} url={testo('avatar')} tonda caricando={caricando === 'avatar'}
                    onFile={(f) => void carica(f, 'avatar')} onRimuovi={() => set('avatar', '')} />
                  <FotoCampo etichetta={tr("Immagine di copertina")} url={testo('cover')} caricando={caricando === 'cover'}
                    onFile={(f) => void carica(f, 'cover')} onRimuovi={() => set('cover', '')} />
                </div>
                {erroreFoto && <p className="mt-2 text-label text-red-500">{tr(erroreFoto)}</p>}
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input label={tr("Nome o titolo")} required value={testo('name')} onChange={(e) => set('name', e.target.value)} placeholder={tr("Studio Rossi")} maxLength={80} />
                  <Input label={tr("Sottotitolo")} value={testo('role')} onChange={(e) => set('role', e.target.value)} placeholder={tr("Hair Stylist · Milano")} maxLength={80} />
                  <Input label={tr("Nome attività")} value={testo('business')} onChange={(e) => set('business', e.target.value)} placeholder={tr("Studio Rossi Parrucchieri")} maxLength={80} />
                  <Input label={tr("Username")} value={testo('username')} onChange={(e) => set('username', e.target.value.replace(/\s/g, ''))} placeholder={tr("studiorossi")} maxLength={40} iconLeft={<span className="text-body">@</span>} />
                </div>
                <Textarea
                  containerClassName="mt-4"
                  label={tr("Breve descrizione")}
                  rows={3}
                  value={testo('bio')}
                  onChange={(e) => set('bio', e.target.value)}
                  placeholder={tr("Tagli moderni, styling e trattamenti professionali.")}
                  maxLength={240}
                  counter={`${testo('bio').length}/240`}
                />
              </Sezione>
            )}

            {sezione === 'link' && (
              <Sezione titolo={tr("Pulsanti e link")} testo={tr("Il primo pulsante è quello principale. Trascina per cambiare l'ordine.")}>
                <ListaBlocchi
                  blocchi={blocchi}
                  aperto={aperto}
                  onApri={(id) => setAperto(aperto === id ? null : id)}
                  onOrdina={setBlocchi}
                  onAggiorna={aggiorna}
                  onDuplica={duplica}
                  onElimina={(id) => setBlocchi(blocchi.filter((b) => b.id !== id))}
                />
                <Button variant="outline" size="md" rounded="input" uppercase={false} className="mt-4 w-full" iconLeft={<Plus size={17} strokeWidth={2.5} />}
                  onClick={() => setAggiungi(true)} disabled={blocchi.length >= 30}>
                  {tr("Aggiungi link")}
                </Button>
              </Sezione>
            )}

            {sezione === 'social' && (
              <Sezione titolo={tr("Social")} testo={tr("Scrivi lo username o incolla il link: le icone compaiono da sole sotto il profilo.")}>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {PAGE_SOCIALS.map((r) => (
                    <li key={r}>
                      <Input
                        label={tr(PAGE_SOCIAL_INFO[r].nome)}
                        value={socials[r] ?? ''}
                        onChange={(e) => set('socials', { ...socials, [r]: e.target.value })}
                        placeholder={PAGE_SOCIAL_INFO[r].segnaposto}
                        maxLength={200}
                      />
                    </li>
                  ))}
                </ul>
              </Sezione>
            )}

            {sezione === 'contatti' && (
              <Sezione titolo={tr("Contatti")} testo={tr("Compaiono in una scheda in fondo alla pagina. Lascia vuoto quello che non vuoi mostrare.")}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <CampoTelefono label={tr("Telefono")} value={testo('phone')} onChange={(v) => set('phone', v)} placeholder="+39 02 1234 5678" />
                  <CampoTelefono label={tr("WhatsApp")} value={testo('whatsapp')} onChange={(v) => set('whatsapp', v)} placeholder="+39 333 123 4567" />
                  <Input label={tr("Email")} type="email" value={testo('email')} onChange={(e) => set('email', e.target.value)} placeholder={tr("ciao@studiorossi.it")} iconLeft={<Mail size={16} />} />
                  <Input label={tr("Sito web")} value={testo('website')} onChange={(e) => set('website', e.target.value)} placeholder={tr("www.studiorossi.it")} iconLeft={<Globe size={16} />} />
                  <Input containerClassName="sm:col-span-2" label={tr("Indirizzo")} value={testo('address')} onChange={(e) => set('address', e.target.value)} placeholder={tr("Via Roma 10, Milano")} iconLeft={<MapPin size={16} />} />
                </div>
                <div className="mt-5 rounded-[18px] border border-line bg-canvas-soft/60 p-4">
                  <Toggle
                    checked={builder.data.saveContact !== false}
                    onChange={(v) => set('saveContact', v)}
                    label={tr("Pulsante “Salva contatto”")}
                    description={tr("Chi visita la pagina salva nome, telefono, email e indirizzo in rubrica con un tocco.")}
                  />
                </div>
              </Sezione>
            )}

            {sezione === 'aspetto' && (
              <Sezione titolo={tr("Aspetto")} testo={tr("Colori, pulsanti, font e spaziatura. L'anteprima cambia mentre scegli.")}>
                <Gruppo titolo={tr("Tema")}>
                  <Segmento valore={tema} opzioni={[{ id: 'chiaro', label: 'Chiaro' }, { id: 'scuro', label: 'Scuro' }]} onChange={(v) => cambiaTema(v as 'chiaro' | 'scuro')} />
                </Gruppo>
                <Gruppo titolo={tr("Colori")}>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Colore etichetta={tr("Colore principale")} valore={testo('accentColor') || preset.accentColor} onChange={(v) => set('accentColor', v)} />
                    <Colore etichetta={tr("Sfondo")} valore={testo('bgColor') || preset.bgColor} onChange={(v) => set('bgColor', v)} />
                    <Colore etichetta={tr("Testo")} valore={testo('textColor') || preset.textColor} onChange={(v) => set('textColor', v)} />
                    <Colore etichetta={tr("Pulsanti")} valore={testo('buttonColor') || preset.buttonColor} onChange={(v) => set('buttonColor', v)} />
                  </div>
                </Gruppo>
                <Gruppo titolo={tr("Stile dei pulsanti")}>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {PAGE_BUTTON_STYLES.map((s) => (
                      <Scelta key={s} attiva={dati.buttonStyle === s} onClick={() => set('buttonStyle', s)}>
                        <MiniPulsante stile={s} colore={testo('buttonColor') || preset.buttonColor} />
                        <span className="mt-2 block text-label font-semibold text-ink">{STILE_LABEL[s]}</span>
                      </Scelta>
                    ))}
                  </div>
                  <p className="mt-2 text-label text-ink-muted">{tr("Il primo pulsante resta sempre pieno: è l'azione principale.")}</p>
                </Gruppo>
                <Gruppo titolo={tr("Font")}>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {PAGE_FONTS.map((f) => (
                      <Scelta key={f} attiva={dati.font === f} onClick={() => set('font', f)}>
                        <span className={cn('block text-[26px] leading-none font-bold text-ink', f === 'deciso' && 'uppercase')} style={{ fontFamily: FONT_LABEL[f].famiglia }}>{tr("Aa")}</span>
                        <span className="mt-2 block text-label font-semibold text-ink">{tr(FONT_LABEL[f].nome)}</span>
                      </Scelta>
                    ))}
                  </div>
                </Gruppo>
                <Gruppo titolo={tr("Spaziatura")}>
                  <Segmento valore={dati.spacing ?? 'normale'} opzioni={PAGE_SPACINGS.map((s) => ({ id: s, label: SPAZIO_LABEL[s] }))} onChange={(v) => set('spacing', v)} />
                </Gruppo>
              </Sezione>
            )}

            <PassoSuccessivo sezione={sezione} onVai={setSezione} />
          </Card>

          {/* --------------------------------------------- pubblica -- */}
          <Card padding="none" className="p-5 md:p-6">
            <CampoSlug
              valore={slug}
              stato={statoSlug}
              onChange={(v) => {
                setSlugToccato(true);
                /* Mentre si scrive: minuscole, numeri e trattini. Il resto
                   (trattini ai bordi, accenti) lo sistema l'uscita dal campo. */
                setSlug(v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]+/g, '-').replace(/-{2,}/g, '-').slice(0, 40));
              }}
              onBlur={() => setSlug((v) => normalizzaSlugPagina(v))}
            />
            {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <Button
                variant="primary"
                size="lg"
                loading={builder.status === 'loading' || salvataggio === 'loading'}
                onClick={() => void pubblica()}
                iconRight={idQr ? <Check size={18} strokeWidth={2.5} /> : <ArrowRight size={18} strokeWidth={2.5} />}
              >
                {idQr ? tr("Salva le modifiche") : tr("Pubblica la pagina")}
              </Button>
              {salvataggio === 'ok' ? (
                <span className="flex items-center gap-1.5 text-body font-semibold text-ink-deep">
                  <Check size={16} strokeWidth={3} />{' '}{tr("Salvato: chi inquadra il QR vede già la nuova versione.")}
                </span>
              ) : (
                <p className="max-w-[46ch] text-body text-ink-muted">
                  {idQr
                    ? tr("Cambia quello che vuoi: il QR stampato resta lo stesso.")
                    : tr("Creiamo il QR dinamico della pagina. Potrai cambiare tutto anche dopo averlo stampato.")}
                </p>
              )}
            </div>
            {!modifica && me && !pianoConPagina && (
              <p className="mt-3 text-label text-ink-muted">
                {tr("Pubblicare la DenQr Page è incluso nei piani Starter e Pro.")}{' '}
                <a href="/prezzi" className="font-semibold text-ink underline underline-offset-2">{tr("Vedi i piani")}</a>
              </p>
            )}
          </Card>
        </div>

        {/* ------------------------------------------- anteprima -- */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-body-lg font-bold text-ink">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-pill bg-yellow-500 opacity-70 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2.5 rounded-pill bg-yellow-600" />
                </span>
                {tr("Anteprima live")}
              </p>
              <SceltaVista vista={vista} onChange={setVista} />
            </div>
            <PagePreview dati={dati} vista={vista} lingua={lingua} altezza={vista === 'mobile' ? 620 : 640} />
          </div>
        </aside>
      </div>

      {/* Spazio sotto l'editor: il pulsante flottante non deve coprire "Salva". */}
      <div aria-hidden className="h-16 lg:hidden" />

      {/* Telefono: l'anteprima si apre da un pulsante fisso in basso. */}
      <button
        type="button"
        onClick={() => { setVista('mobile'); setAnteprimaAperta(true); }}
        className="fixed right-4 bottom-[calc(var(--spacing-barra-app)+env(safe-area-inset-bottom)+12px)] z-30 flex h-12 items-center gap-2 rounded-pill bg-ink px-5 text-body-lg font-semibold text-white shadow-[0_12px_30px_-8px_rgba(14,15,12,0.5)] lg:hidden"
      >
        <Eye size={18} aria-hidden />{' '}{tr("Anteprima")}
      </button>
      {anteprimaAperta && (
        <div role="dialog" aria-modal="true" aria-label={tr("Anteprima della pagina")} className="fixed inset-0 z-[95] flex flex-col bg-ink/85 p-4 backdrop-blur-sm lg:hidden">
          <div className="flex items-center justify-between">
            <SceltaVista vista={vista} onChange={setVista} scuro />
            <button type="button" onClick={() => setAnteprimaAperta(false)} aria-label={tr("Chiudi l'anteprima")}
              className="flex size-11 items-center justify-center rounded-pill bg-white text-ink">
              <X size={20} />
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center overflow-hidden pt-4">
            <PagePreview dati={dati} vista={vista} lingua={lingua} altezza={Math.min(640, typeof window === 'undefined' ? 600 : window.innerHeight - 140)} />
          </div>
        </div>
      )}

      <Modal open={aggiungi} onClose={() => setAggiungi(false)} title={tr("Aggiungi un pulsante")} description={tr("Scegli cosa deve aprire. Poi scrivi il link, il numero o lo username.")} size="lg">
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {PAGE_BLOCK_KINDS.map((k) => {
            const Icona = ICONA_BLOCCO[k];
            return (
              <li key={k}>
                <button type="button" onClick={() => aggiungiBlocco(k)}
                  className="flex min-h-14 w-full items-center gap-3 rounded-[16px] border border-line bg-surface px-3 text-left text-body font-semibold text-ink transition-all hover:-translate-y-0.5 hover:border-ink">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-yellow-100 text-ink-deep"><Icona size={17} /></span>
                  {tr(PAGE_BLOCK_INFO[k].nome)}
                </button>
              </li>
            );
          })}
        </ul>
      </Modal>

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />
    </>
  );
}

/* ================================================================ pezzi == */

function chiaro(hex: string): boolean {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return true;
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => parseInt(h!, 16) / 255);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.55;
}

function Sezione({ titolo, testo, children }: { titolo: string; testo: string; children: ReactNode }) {
  const tr = useT();
  return (
    <section>
      <h2 className="text-[22px] leading-tight font-bold text-ink">{tr(titolo)}</h2>
      <p className="mt-1 text-body text-ink-muted">{tr(testo)}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Gruppo({ titolo, children }: { titolo: string; children: ReactNode }) {
  const tr = useT();
  return (
    <div className="border-t border-line py-5 first:border-t-0 first:pt-0 last:pb-0">
      <p className="mb-3 text-body font-semibold text-ink">{tr(titolo)}</p>
      {children}
    </div>
  );
}

function PassoSuccessivo({ sezione, onVai }: { sezione: SezioneId; onVai: (s: SezioneId) => void }) {
  const tr = useT();
  const i = SEZIONI.findIndex((s) => s.id === sezione);
  const dopo = SEZIONI[i + 1];
  if (!dopo) return null;
  return (
    <div className="mt-7 flex justify-end border-t border-line pt-5">
      <Button variant="dark" size="md" rounded="input" uppercase={false} iconRight={<ArrowRight size={16} />} onClick={() => onVai(dopo.id)}>
        {tr("Avanti:")}{' '}{tr(dopo.label)}
      </Button>
    </div>
  );
}

function Segmento({ valore, opzioni, onChange }: { valore: string; opzioni: { id: string; label: string }[]; onChange: (v: string) => void }) {
  const tr = useT();
  return (
    <div role="radiogroup" className="inline-flex rounded-pill border border-line bg-canvas-soft p-1">
      {opzioni.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={valore === o.id} onClick={() => onChange(o.id)}
          className={cn('min-h-9 rounded-pill px-4 text-body font-semibold transition-colors', valore === o.id ? 'bg-ink text-white' : 'text-ink hover:bg-surface')}>
          {tr(o.label)}
        </button>
      ))}
    </div>
  );
}

function SceltaVista({ vista, onChange, scuro }: { vista: 'mobile' | 'desktop'; onChange: (v: 'mobile' | 'desktop') => void; scuro?: boolean }) {
  const tr = useT();
  const voci = [
    { id: 'mobile' as const, label: 'Mobile', icona: Smartphone },
    { id: 'desktop' as const, label: 'Desktop', icona: Monitor },
  ];
  return (
    <div role="radiogroup" aria-label={tr("Dispositivo dell'anteprima")} className={cn('inline-flex rounded-pill border p-1', scuro ? 'border-white/20 bg-white/10' : 'border-line bg-surface')}>
      {voci.map(({ id, label, icona: Icona }) => (
        <button key={id} type="button" role="radio" aria-checked={vista === id} onClick={() => onChange(id)}
          className={cn(
            'flex min-h-9 items-center gap-1.5 rounded-pill px-3 text-label font-semibold transition-colors',
            vista === id ? (scuro ? 'bg-white text-ink' : 'bg-ink text-white') : scuro ? 'text-white' : 'text-ink hover:bg-canvas-soft',
          )}>
          <Icona size={14} aria-hidden /> {tr(label)}
        </button>
      ))}
    </div>
  );
}

function Scelta({ attiva, onClick, children }: { attiva: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={attiva} onClick={onClick}
      className={cn(
        'rounded-[16px] border bg-surface p-3 text-center transition-all',
        attiva ? 'border-ink ring-2 ring-yellow-500 ring-offset-1' : 'border-line hover:border-ink',
      )}>
      {children}
    </button>
  );
}

function MiniPulsante({ stile, colore }: { stile: PageButtonStyle; colore: string }) {
  const testoChiaro = !chiaro(colore);
  const base = 'mx-auto flex h-7 w-full items-center gap-1.5 px-2';
  if (stile === 'pieno') return <span className={cn(base, 'rounded-[8px]')} style={{ background: colore }}><Riga chiara={testoChiaro} /></span>;
  if (stile === 'outline') return <span className={cn(base, 'rounded-[8px]')} style={{ boxShadow: `inset 0 0 0 1.5px ${colore}` }}><Riga /></span>;
  if (stile === 'soft') return <span className={cn(base, 'rounded-[8px]')} style={{ background: `${colore}1f` }}><Riga /></span>;
  return <span className={cn(base, 'border-b border-line-strong')}><Riga /></span>;
}

function Riga({ chiara }: { chiara?: boolean }) {
  return <span className={cn('h-1.5 w-3/5 rounded-pill', chiara ? 'bg-white/80' : 'bg-ink/50')} />;
}

function ModelloCard({ id, attivo, onClick }: { id: PageTemplate; attivo: boolean; onClick: () => void }) {
  const tr = useT();
  const p = PAGE_TEMPLATE_PRESETS[id];
  return (
    <button type="button" aria-pressed={attivo} onClick={onClick}
      className={cn(
        'group w-full overflow-hidden rounded-[22px] border bg-surface text-left transition-all',
        attivo ? 'border-ink ring-2 ring-yellow-500 ring-offset-2' : 'border-line hover:-translate-y-0.5 hover:border-ink hover:shadow-card',
      )}>
      {/* Anteprima vera del modello: la pagina disegnata dallo stesso renderer, in un telefono, su uno sfondo Higgsfield. */}
      <span className="relative block aspect-[3/4] overflow-hidden bg-canvas-soft">
        {/* eslint-disable-next-line @next/next/no-img-element -- anteprima statica, dimensioni note */}
        <img
          src={`/denqr-page/modelli/${id}.webp`}
          alt={tr("Anteprima del modello {v1}", { v1: p.nome })}
          width={600}
          height={800}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {attivo && (
          <span className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-pill bg-yellow-500 text-ink shadow-card">
            <Check size={16} strokeWidth={3} />
          </span>
        )}
      </span>
      <span className="block border-t border-line px-4 py-3">
        <span className="block text-body font-bold text-ink">{tr(p.nome)}</span>
        <span className="block text-label text-ink-muted">{tr(p.nota)}</span>
      </span>
    </button>
  );
}

function Colore({ etichetta, valore, onChange }: { etichetta: string; valore: string; onChange: (v: string) => void }) {
  const tr = useT();
  const [bozza, setBozza] = useState(valore);
  useEffect(() => setBozza(valore), [valore]);
  return (
    <label className="flex items-center gap-3 rounded-[14px] border border-line bg-surface p-2.5 pr-3">
      <span className="relative size-10 shrink-0 overflow-hidden rounded-[10px] border border-line" style={{ background: valore }}>
        <input type="color" value={valore} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label={tr(etichetta)}
          className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-label font-semibold text-ink-muted">{tr(etichetta)}</span>
        <input
          value={bozza}
          onChange={(e) => {
            const v = e.target.value.trim();
            setBozza(v);
            if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v.toUpperCase());
          }}
          className="w-full bg-transparent font-mono text-body text-ink uppercase outline-none"
          aria-label={tr("{v1} (esadecimale)", { v1: etichetta })}
          maxLength={7}
        />
      </span>
    </label>
  );
}

function FotoCampo({ etichetta, url, tonda, caricando, onFile, onRimuovi }: {
  etichetta: string; url: string; tonda?: boolean; caricando: boolean; onFile: (f: File) => void; onRimuovi: () => void;
}) {
  const tr = useT();
  return (
    <div>
      <p className="mb-1.5 text-label font-semibold text-ink">{tr(etichetta)}</p>
      <div className="flex items-center gap-3">
        <label className={cn(
          'relative flex shrink-0 cursor-pointer items-center justify-center overflow-hidden border border-dashed border-ink/30 bg-canvas-soft text-ink-muted transition-colors hover:border-ink',
          tonda ? 'size-20 rounded-pill' : 'h-20 w-full min-w-[160px] rounded-[16px]',
          caricando && 'pointer-events-none opacity-60',
        )}>
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- immagine caricata dall'utente
            <img src={url} alt="" className="size-full object-cover" />
          ) : tonda ? (
            <UserRound size={26} aria-hidden />
          ) : (
            <span className="flex items-center gap-2 text-label font-semibold"><ImagePlus size={18} aria-hidden /> {caricando ? tr("Carico…") : tr("Carica immagine")}</span>
          )}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label={tr(etichetta)}
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
        </label>
        {url && (
          <button type="button" onClick={onRimuovi} aria-label={tr("Rimuovi {v1}", { v1: etichetta })} className="flex size-10 shrink-0 items-center justify-center rounded-pill text-ink-muted hover:bg-canvas-soft hover:text-red-500">
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------- lista dei pulsanti -- */

/**
 * Pulsanti riordinabili. Trascinamento con il puntatore (mouse e dito,
 * senza librerie): si afferra la maniglia e la riga si sposta appena il
 * dito supera la metà di quella vicina. Da tastiera: frecce su/giù sulla
 * maniglia.
 */
function ListaBlocchi({ blocchi, aperto, onApri, onOrdina, onAggiorna, onDuplica, onElimina }: {
  blocchi: PageBlock[];
  aperto: string | null;
  onApri: (id: string) => void;
  onOrdina: (b: PageBlock[]) => void;
  onAggiorna: (id: string, patch: Partial<PageBlock>) => void;
  onDuplica: (id: string) => void;
  onElimina: (id: string) => void;
}) {
  const tr = useT();
  const lista = useRef<HTMLUListElement>(null);
  const [trascinato, setTrascinato] = useState<string | null>(null);
  const ultimo = useRef(blocchi);
  ultimo.current = blocchi;

  const sposta = (da: number, a: number) => {
    const arr = [...ultimo.current];
    const [x] = arr.splice(da, 1);
    arr.splice(a, 0, x!);
    onOrdina(arr);
  };

  const inizia = (e: React.PointerEvent, id: string) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setTrascinato(id);
  };
  const muovi = (e: React.PointerEvent, id: string) => {
    if (trascinato !== id || !lista.current) return;
    const righe = Array.from(lista.current.children) as HTMLElement[];
    const i = ultimo.current.findIndex((b) => b.id === id);
    const prima = righe[i - 1];
    const dopo = righe[i + 1];
    if (prima) {
      const r = prima.getBoundingClientRect();
      if (e.clientY < r.top + r.height / 2) return sposta(i, i - 1);
    }
    if (dopo) {
      const r = dopo.getBoundingClientRect();
      if (e.clientY > r.top + r.height / 2) return sposta(i, i + 1);
    }
  };

  if (blocchi.length === 0) {
    return (
      <p className="rounded-[18px] border border-dashed border-ink/25 p-6 text-center text-body text-ink-muted">
        {tr("Nessun pulsante ancora. Aggiungi il primo: prenota, WhatsApp, sito web…")}
      </p>
    );
  }

  return (
    <ul ref={lista} className="space-y-2.5">
      {blocchi.map((b, i) => {
        const info = PAGE_BLOCK_INFO[b.kind];
        const Icona = ICONA_BLOCCO[b.kind];
        const aperta = aperto === b.id;
        const attivo = b.enabled !== false;
        const linkRotto = Boolean(b.value?.trim()) && pageBlockHref(b) === '#';
        return (
          <li
            key={b.id}
            className={cn(
              'rounded-[18px] border bg-surface transition-[box-shadow,border-color] duration-200',
              trascinato === b.id ? 'border-ink shadow-raised' : 'border-line',
              !attivo && 'opacity-60',
            )}
          >
            <div className="flex items-center gap-1.5 p-2 pr-3">
              <button
                type="button"
                aria-label={tr("Sposta {v1} (usa le frecce)", { v1: b.label || info.nome })}
                onPointerDown={(e) => inizia(e, b.id!)}
                onPointerMove={(e) => muovi(e, b.id!)}
                onPointerUp={() => setTrascinato(null)}
                onPointerCancel={() => setTrascinato(null)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && i > 0) { e.preventDefault(); sposta(i, i - 1); }
                  if (e.key === 'ArrowDown' && i < blocchi.length - 1) { e.preventDefault(); sposta(i, i + 1); }
                }}
                className="flex size-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-[10px] text-ink-muted hover:bg-canvas-soft active:cursor-grabbing"
              >
                <GripVertical size={18} />
              </button>
              <button type="button" onClick={() => onApri(b.id!)} aria-expanded={aperta} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-[12px]', i === 0 ? 'bg-ink text-yellow-500' : 'bg-yellow-100 text-ink-deep')}>
                  <Icona size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-body font-semibold text-ink">
                    {b.label || tr(info.etichetta)}
                    {i === 0 && <span className="ml-2 rounded-pill bg-yellow-500 px-1.5 py-0.5 align-middle text-caption font-bold text-ink">{tr("Principale")}</span>}
                  </span>
                  <span className={cn('block truncate text-label', b.value ? 'text-ink-muted' : 'text-red-500')}>
                    {b.value || tr("{v1}: da compilare", { v1: info.nome })}
                  </span>
                </span>
              </button>
              <Toggle checked={attivo} onChange={(v) => onAggiorna(b.id!, { enabled: v })} className="shrink-0" />
            </div>
            {aperta && (
              <div className="border-t border-line p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input label={tr("Testo del pulsante")} value={b.label ?? ''} onChange={(e) => onAggiorna(b.id!, { label: e.target.value })} placeholder={tr(info.etichetta)} maxLength={60} />
                  {/* Chiamata e WhatsApp: numero con bandiera. Se nel blocco c'è già
                      un link (es. wa.me/…) resta il campo libero, per non rovinarlo. */}
                  {(b.kind === 'call' || b.kind === 'whatsapp') && !/^https?:/i.test(b.value.trim()) ? (
                    <CampoTelefono label={tr(info.nome)} value={b.value} onChange={(v) => onAggiorna(b.id!, { value: v })} placeholder={info.segnaposto} />
                  ) : (
                    <Input
                      label={tr(info.nome)}
                      value={b.value}
                      onChange={(e) => onAggiorna(b.id!, { value: e.target.value })}
                      placeholder={info.segnaposto}
                      maxLength={500}
                      error={linkRotto ? 'Non sembra un link valido: scrivilo per intero, es. https://www.esempio.it' : undefined}
                    />
                  )}
                </div>
                <div className="mt-3 flex flex-wrap justify-end gap-2">
                  <Button variant="ghost" size="sm" rounded="input" uppercase={false} iconLeft={<CopyPlus size={15} />} onClick={() => onDuplica(b.id!)}>{tr("Duplica")}</Button>
                  <Button variant="ghost" size="sm" rounded="input" uppercase={false} iconLeft={<Trash2 size={15} />} onClick={() => onElimina(b.id!)} className="text-red-500 hover:text-red-600">{tr("Elimina")}</Button>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* -------------------------------------------- pagina online + il suo QR -- */

const FORMATI: DownloadFormat[] = ['png', 'svg'];

/** Testi del riquadro: quelli di DenQr Page, o di un altro prodotto (DenQr Form). */
export interface TestiQrOnline {
  online: string;
  titolo: string;
  testo: string;
  apri: string;
}
const TESTI_PAGINA: TestiQrOnline = {
  online: 'La tua DenQr Page è online',
  titolo: 'Il QR della tua pagina',
  testo: 'Questo QR porta sempre alla tua DenQr Page. Puoi modificare contenuti e link in qualsiasi momento senza ristamparlo.',
  apri: 'Visualizza pagina',
};

export function PaginaOnline({ qr, design, onDesign, modifica, link, testi = TESTI_PAGINA }: {
  qr: GeneratedQr;
  /** Link da condividere: denqr.com/p/<nome> se scelto, altrimenti quello del QR. */
  link: string;
  design: QrDesign;
  onDesign: (patch: Partial<QrDesign>) => void;
  modifica: boolean;
  testi?: TestiQrOnline;
}) {
  const tr = useT();
  const [personalizza, setPersonalizza] = useState(false);
  const [scarico, setScarico] = useState<DownloadFormat | null>(null);
  const [copiato, setCopiato] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  const scarica = async (f: DownloadFormat) => {
    setErrore(null);
    setScarico(f);
    try {
      await downloadQr({ ...qr, design }, f, 1024, { consentiLocale: true });
    } catch (e) {
      setErrore(friendlyError(e, 'Download non riuscito.'));
    } finally {
      setScarico(null);
    }
  };
  const copia = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiato(true);
      setTimeout(() => setCopiato(false), 2000);
    } catch {
      setErrore('Copia non riuscita: seleziona il link e copialo a mano.');
    }
  };
  const condividi = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: qr.name, url: link }); } catch { /* annullato */ }
    } else {
      void copia();
    }
  };

  return (
    <section id="pagina-online" className="mb-6 scroll-mt-24 overflow-hidden rounded-panel bg-ink-deep text-white">
      <div className="grid grid-cols-1 gap-6 p-6 md:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div>
          {!modifica && (
            <p className="inline-flex items-center gap-2 rounded-pill bg-yellow-500 px-3 py-1 text-label font-bold text-ink">
              <Check size={14} strokeWidth={3} /> {testi.online}
            </p>
          )}
          <h2 className="mt-4 font-display-wise text-[34px] leading-[0.95] uppercase sm:text-[40px]">{tr(testi.titolo)}</h2>
          <p className="mt-3 max-w-[52ch] text-body-lg text-white/80">{tr(testi.testo)}</p>
          {link && (
            <div className="mt-5 flex max-w-[520px] items-center gap-2 rounded-pill bg-white/10 p-1.5 pl-4 ring-1 ring-white/15">
              <span className="min-w-0 flex-1 truncate text-body font-semibold">{link.replace(/^https?:\/\//, '')}</span>
              <button type="button" onClick={() => void copia()} className="flex h-9 shrink-0 items-center gap-1.5 rounded-pill bg-white px-3.5 text-label font-bold text-ink hover:bg-yellow-100">
                {copiato ? <Check size={14} strokeWidth={3} /> : <Copy size={14} />} {copiato ? tr("Copiato") : tr("Copia link")}
              </button>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2.5">
            {link && (
              <ButtonLink href={link} target="_blank" rel="noopener noreferrer" variant="primary" size="md" iconLeft={<ExternalLink size={16} />}>
                {testi.apri}
              </ButtonLink>
            )}
            {FORMATI.map((f) => (
              <Button key={f} variant="onDark" size="md" loading={scarico === f} iconLeft={<Download size={16} />} onClick={() => void scarica(f)}>
                {tr("Scarica")}{' '}{f.toUpperCase()}
              </Button>
            ))}
            <Button variant="onDark" size="md" iconLeft={<Palette size={16} />} onClick={() => setPersonalizza(true)}>{tr("Personalizza QR")}</Button>
            <Button variant="onDark" size="md" iconLeft={<Share2 size={16} />} onClick={() => void condividi()}>{tr("Condividi")}</Button>
          </div>
          {errore && <p className="mt-3 text-label text-yellow-200">{tr(errore)}</p>}
        </div>
        <div className="mx-auto rounded-[24px] bg-white p-4">
          <QrPreview payload={qr.content} design={design} size={176} showBrackets={false} />
        </div>
      </div>

      <Modal open={personalizza} onClose={() => setPersonalizza(false)} title={tr("Personalizza il QR")} description={tr("Colori, forme, logo e cornice. Il link resta lo stesso.")} size="lg">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_200px]">
          <QrCustomizer design={design} onChange={onDesign} layout="list" title={null} />
          <div className="md:sticky md:top-0">
            <QrPreview payload={qr.content} design={design} size={200} />
          </div>
        </div>
      </Modal>
    </section>
  );
}

/* ------------------------------------------------- link denqr.com/p/... -- */

export function CampoSlug({ valore, stato, onChange, onBlur, prefisso = 'denqr.com/p/', id = 'denqr-page-slug', etichetta = 'Il link della tua pagina' }: {
  prefisso?: string;
  id?: string;
  etichetta?: string;
  valore: string;
  stato: { stato: 'vuoto' | 'controllo' | 'libero' | 'occupato'; messaggio: string | null };
  onChange: (v: string) => void;
  onBlur: () => void;
}) {
  const tr = useT();
  return (
    <div className="mb-5">
      <label htmlFor={id} className="block text-body font-semibold text-ink">{tr(etichetta)}</label>
      <div
        className={cn(
          'mt-2 flex h-12 items-center overflow-hidden rounded-input border bg-surface transition-shadow focus-within:ring-3 focus-within:ring-yellow-500/50',
          stato.stato === 'occupato' ? 'border-red-500' : 'border-ink',
        )}
      >
        <span className="flex h-full shrink-0 items-center border-r border-line bg-canvas-soft px-3.5 text-body font-semibold text-ink-muted">{tr(prefisso)}</span>
        <input
          id={id}
          value={valore}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={tr("studiorossi")}
          maxLength={40}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={`${id}-stato`}
          aria-invalid={stato.stato === 'occupato'}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-body-lg font-semibold text-ink outline-none placeholder:font-normal placeholder:text-ink-muted/60"
        />
        <span className="pr-3.5" aria-hidden>
          {stato.stato === 'controllo' && <Loader2 size={18} className="animate-spin text-ink-muted" />}
          {stato.stato === 'libero' && <span className="flex size-6 items-center justify-center rounded-pill bg-yellow-500 text-ink"><Check size={14} strokeWidth={3} /></span>}
          {stato.stato === 'occupato' && <span className="flex size-6 items-center justify-center rounded-pill bg-red-500 text-white"><X size={14} strokeWidth={3} /></span>}
        </span>
      </div>
      <p id={`${id}-stato`} role="status" className={cn('mt-1.5 min-h-5 text-label', stato.stato === 'occupato' ? 'text-red-500' : 'text-ink-muted')}>
        {stato.stato === 'occupato'
          ? stato.messaggio
          : stato.stato === 'libero'
            ? tr("Disponibile. Il QR resta lo stesso: questo è il link da mettere in bio o da inviare.")
            : stato.stato === 'controllo'
              ? tr("Controllo la disponibilità…")
              : tr("Facoltativo: lettere minuscole, numeri e trattini.")}
      </p>
    </div>
  );
}

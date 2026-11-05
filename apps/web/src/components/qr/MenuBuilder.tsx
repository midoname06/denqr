'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, Download, Image as ImageIcon,
  Eye, Images, Info, Languages, LayoutTemplate, Lock, Pencil, Plus, ScanLine, Sparkles, Trash2, Upload, UtensilsCrossed, X,
} from 'lucide-react';
import {
  MENU_CURRENCIES, MENU_FONTS, MENU_LANGUAGE_LABEL, MENU_LAYOUTS, MENU_SHAPES, MENU_STYLES, MENU_STYLE_INFO, MENU_TAGS, MENU_TAG_LABEL,
  formattaPrezzo, menuInLingua, type MenuItemData, type MenuLayout, type MenuPageData, type MenuSectionData, type MenuStyle, type MenuTranslation,
} from '@qrv/core';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { useQrBuilder } from '@/hooks/useQrBuilder';
import { useScorriAlPasso } from '@/hooks/useScorriAlPasso';
import { useSession } from '@/hooks/useSession';
import { Card } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Stepper } from '@/components/ui/Stepper';
import { Toggle } from '@/components/ui/Toggle';
import { Input, Textarea } from '@/components/ui/Field';
import { QrPreview } from './QrPreview';
import { QrCustomizer } from './QrCustomizer';
import { MenuPreview } from './MenuPreview';
import { CampoTelefono } from './CampoTelefono';
import { MENU_TEMPLATES } from './menuTemplates';
import { MENU_MODELLI_PRO, conFotoAssolute } from './menuModelliPro';
import { FunzionePremiumDialog, type FunzioneBloccata } from './FunzionePremiumDialog';
import { conRitorno } from '@/lib/ritorno';
import { SalvaDashboardUpsell } from './SalvaDashboardUpsell';
import { uploadImmagine } from '@/services/filesService';
import { scansionaMenu, strumentiMenu, traduciMenu, type StrumentiMenu } from '@/services/menuService';
import { StockFotoModal } from './StockFotoModal';
import { changeQrDestination } from '@/services/qrCodesService';
import { friendlyError } from '@/lib/api';
import type { DownloadFormat } from '@/services/qrService';
import { cn } from '@/utils/cn';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { menuTradotto } from '@/lib/esempiTradotti';

const FORMATI: DownloadFormat[] = ['png', 'svg', 'pdf'];

const LAYOUT_LABEL: Record<MenuLayout, { nome: string; nota: string }> = {
  'testo-tab': { nome: 'Testo con tab', nota: 'Senza foto, tab in alto' },
  'lista-foto-sezione': { nome: 'Lista con foto di sezione', nota: 'Una foto per sezione' },
  'card-scorrimento': { nome: 'Card a scorrimento', nota: 'Foto grandi, scorri di lato' },
  copertine: { nome: 'Copertine di sezione', nota: 'Tocca la copertina, poi i piatti' },
  'tab-foto-sinistra': { nome: 'Tab con foto a sinistra', nota: 'Il più usato' },
  griglia: { nome: 'Griglia a 2 colonne', nota: 'Foto quadrate sopra' },
};

const FONT_LABEL: Record<(typeof MENU_FONTS)[number], string> = {
  classico: 'Classico', pulito: 'Pulito', morbido: 'Morbido', moderno: 'Moderno', amichevole: 'Amichevole',
};
const SHAPE_LABEL: Record<(typeof MENU_SHAPES)[number], string> = { cerchio: 'Cerchio', arrotondato: 'Arrotondato', quadrato: 'Quadrato' };

/** Sfondi pronti: tinte chiare e scure che stanno bene con qualunque accento. */
const SFONDI = ['#FFFFFF', '#FFFDF7', '#FAF6EF', '#F3F7F2', '#FFF6FA', '#F4F6FB', '#14100E', '#0C1B29', '#1B2A1F', '#2B1A2E'];

const nuovoId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * MenuBuilder — il menu digitale del locale.
 *
 * Passo 1: a sinistra il locale e le sezioni con i piatti, al centro il
 * telefono con la pagina vera (stesso renderer di qr.denqr.com), a destra
 * layout, aspetto e contatti. Passi 2 e 3 come gli altri builder: disegno
 * del codice e download. In modalità modifica (`qrId`) il pulsante finale
 * salva il nuovo menu sul QR già stampato.
 */
export function MenuBuilder({
  type,
  qrId,
  datiSalvati,
  onSalvato,
}: {
  type: QrTypeDefinition;
  qrId?: string;
  datiSalvati?: Partial<MenuPageData>;
  onSalvato?: () => void;
}) {
  const tr = useT();
  const linguaSito = useLingua();
  const builder = useQrBuilder(type);
  const { status: sessionStatus, me } = useSession({ redirect: false });
  const isGuest = sessionStatus === 'unauthenticated';
  /* Il menu digitale è dei piani a pagamento: il builder si vede, ma il
     QR si genera solo se il piano lo include (lato API vale lo stesso). */
  const pianoConMenu = (me?.entitlements?.features as { menu?: boolean } | undefined)?.menu === true;
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);
  const uid = useId();
  const [passo, setPasso] = useState(0);
  const inizioRef = useRef<HTMLDivElement>(null);
  useScorriAlPasso(passo, inizioRef);
  const [formato, setFormato] = useState<DownloadFormat>('png');
  const [scaricaUpsellOpen, setScaricaUpsellOpen] = useState(false);
  const [modelli, setModelli] = useState(false);
  const [anteprimaAperta, setAnteprimaAperta] = useState(false);
  /* Lingua mostrata nell'anteprima ('' = quella del menu). */
  const [linguaAnteprima, setLinguaAnteprima] = useState('');
  const [caricando, setCaricando] = useState<string | null>(null);
  const [erroreFoto, setErroreFoto] = useState<string | null>(null);
  /* Piatto o sezione aperti nella finestra di modifica. */
  const [piattoAperto, setPiattoAperto] = useState<{ sid: string; iid: string } | null>(null);
  const [sezioneModifica, setSezioneModifica] = useState<string | null>(null);
  const [scheda, setScheda] = useState<'menu' | 'aspetto' | 'info'>('menu');
  const [salvataggio, setSalvataggio] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [erroreSalva, setErroreSalva] = useState<string | null>(null);
  const seminato = useRef(false);
  /* Strumenti opzionali (AI, foto stock): dipendono dalle chiavi sul server. */
  const [strumenti, setStrumenti] = useState<StrumentiMenu | null>(null);
  const [scansione, setScansione] = useState<'idle' | 'loading'>('idle');
  const [erroreScan, setErroreScan] = useState<string | null>(null);
  const [traduzione, setTraduzione] = useState<'idle' | 'loading'>('idle');
  const [erroreTraduzione, setErroreTraduzione] = useState<string | null>(null);
  const [lingueScelte, setLingueScelte] = useState<string[]>([]);
  const [stock, setStock] = useState<{ ricerca: string; applica: (url: string) => void } | null>(null);

  useEffect(() => {
    if (sessionStatus !== 'authenticated') return;
    strumentiMenu().then(setStrumenti).catch(() => setStrumenti(null));
  }, [sessionStatus]);

  const modifica = Boolean(qrId);

  /* In modifica si parte dal menu salvato, non dalla bozza della scheda. */
  useEffect(() => {
    if (!datiSalvati || seminato.current) return;
    seminato.current = true;
    for (const [k, v] of Object.entries(datiSalvati)) builder.setField(k, v);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montaggio
  }, [datiSalvati]);

  const testo = (k: string) => (typeof builder.data[k] === 'string' ? (builder.data[k] as string) : '');
  const bool = (k: string, def = false) => (typeof builder.data[k] === 'boolean' ? (builder.data[k] as boolean) : def);
  const set = (k: string, v: unknown) => builder.setField(k, v);

  const sezioni = (builder.data.sections as MenuSectionData[] | undefined) ?? [];
  const setSezioni = (v: MenuSectionData[]) => set('sections', v);

  const dati: MenuPageData = useMemo(
    () => ({
      venue: testo('venue') || 'Il tuo locale',
      description: testo('description'),
      logo: testo('logo'),
      showLogo: bool('showLogo', true),
      banner: testo('banner'),
      currency: testo('currency') || 'EUR',
      currencyStyle: (testo('currencyStyle') || 'symbol') as 'symbol' | 'code',
      layout: (testo('layout') || 'tab-foto-sinistra') as MenuLayout,
      showItemPhotos: bool('showItemPhotos', true),
      showSectionPhotos: bool('showSectionPhotos', true),
      sections: sezioni.length > 0 ? sezioni : [{ id: 'esempio', name: tr('Prima sezione'), items: [{ id: 'e1', name: tr('Il primo piatto'), price: '9.5', description: tr('Aggiungi sezioni e piatti dal pannello a sinistra') }] }],
      language: testo('language') || 'it',
      translations: (builder.data.translations as Record<string, MenuTranslation> | undefined) ?? {},
      bgType: (testo('bgType') || 'color') as 'color' | 'image',
      bgColor: testo('bgColor') || '#FFFFFF',
      bgImage: testo('bgImage'),
      nameColor: testo('nameColor'),
      textColor: testo('textColor'),
      accentColor: testo('accentColor'),
      pillColor: testo('pillColor'),
      font: (testo('font') || 'morbido') as MenuPageData['font'],
      textSize: (testo('textSize') || 'm') as MenuPageData['textSize'],
      style: (testo('style') || '') as MenuPageData['style'],
      heroTitle: testo('heroTitle'),
      heroSubtitle: testo('heroSubtitle'),
      logoShape: (testo('logoShape') || 'cerchio') as MenuPageData['logoShape'],
      photoShape: (testo('photoShape') || 'arrotondato') as MenuPageData['photoShape'],
      phone: testo('phone'), whatsapp: testo('whatsapp'), maps: testo('maps'), website: testo('website'),
      facebook: testo('facebook'), instagram: testo('instagram'), tiktok: testo('tiktok'),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dipende da tutto builder.data
    [builder.data],
  );
  const datiAnteprima = useMemo(() => menuInLingua(dati, linguaAnteprima), [dati, linguaAnteprima]);

  /* ---------------------------------------------------------- foto -- */
  const carica = async (file: File, dove: string, applica: (url: string) => void) => {
    setErroreFoto(null);
    setCaricando(dove);
    try {
      const salvata = await uploadImmagine(file);
      applica(salvata.url);
    } catch (e) {
      setErroreFoto(friendlyError(e, 'Caricamento non riuscito.'));
    } finally {
      setCaricando(null);
    }
  };

  /* ------------------------------------------------ sezioni e piatti -- */
  const aggiornaSezione = (sid: string, patch: Partial<MenuSectionData>) =>
    setSezioni(sezioni.map((s) => (s.id === sid ? { ...s, ...patch } : s)));
  const aggiornaPiatto = (sid: string, iid: string, patch: Partial<MenuItemData>) =>
    setSezioni(sezioni.map((s) => (s.id === sid ? { ...s, items: s.items.map((it) => (it.id === iid ? { ...it, ...patch } : it)) } : s)));
  const sposta = <T,>(arr: T[], i: number, verso: -1 | 1): T[] => {
    const j = i + verso;
    if (i < 0 || j < 0 || j >= arr.length) return arr;
    const c = [...arr];
    [c[i], c[j]] = [c[j]!, c[i]!];
    return c;
  };
  const aggiungiSezione = () => {
    const s: MenuSectionData = { id: nuovoId('s'), name: '', note: '', photo: '', items: [] };
    setSezioni([...sezioni, s]);
    setSezioneModifica(s.id!);
  };
  const aggiungiPiatto = (sid: string) => {
    const iid = nuovoId('i');
    aggiornaSezione(sid, { items: [...(sezioni.find((s) => s.id === sid)?.items ?? []), { id: iid, name: '', price: '', description: '', photo: '', soldOut: false, tags: [] }] });
    setPiattoAperto({ sid, iid });
  };
  /* Chiudendo un piatto nuovo lasciato senza nome lo si toglie: niente righe vuote. */
  const chiudiPiatto = () => {
    if (piattoAperto) {
      const s = sezioni.find((x) => x.id === piattoAperto.sid);
      const it = s?.items.find((x) => x.id === piattoAperto.iid);
      if (s && it && !it.name.trim() && !it.price?.trim() && !it.photo) aggiornaSezione(s.id!, { items: s.items.filter((x) => x.id !== it.id) });
    }
    setPiattoAperto(null);
  };

  /* ------------------------------------------------- lettura AI del menu -- */
  const importaDaFile = async (file: File) => {
    setErroreScan(null);
    setScansione('loading');
    try {
      const letto = await scansionaMenu(file);
      const nuove: MenuSectionData[] = letto.sections.map((sz) => ({
        id: nuovoId('s'),
        name: sz.name,
        note: sz.note,
        photo: '',
        items: sz.items.map((it) => ({ id: nuovoId('i'), name: it.name, price: it.price, description: it.description, photo: '', soldOut: false, tags: it.tags as MenuItemData['tags'] })),
      }));
      /* Menu ancora vuoto: si prende tutto, nome e valuta compresi. Altrimenti
         le sezioni lette si accodano a quelle già scritte. */
      const vuoto = sezioni.length === 0;
      setSezioni(vuoto ? nuove : [...sezioni, ...nuove]);
      if (vuoto && letto.venue && !testo('venue')) set('venue', letto.venue);
      if (vuoto && letto.description && !testo('description')) set('description', letto.description);
      if (vuoto && letto.currency && MENU_CURRENCIES.some((c) => c.code === letto.currency)) set('currency', letto.currency);
      set('translations', {});
    } catch (e) {
      setErroreScan(friendlyError(e, 'Lettura non riuscita.'));
    } finally {
      setScansione('idle');
    }
  };

  /* ------------------------------------------------------- traduzioni -- */
  const traduzioni = (builder.data.translations as Record<string, MenuTranslation> | undefined) ?? {};
  const linguaMenu = testo('language') || 'it';
  const traduci = async (lingue: string[]) => {
    if (lingue.length === 0 || sezioni.length === 0) return;
    setErroreTraduzione(null);
    setTraduzione('loading');
    try {
      const testi = {
        description: testo('description'),
        heroTitle: stile ? testo('heroTitle') || MENU_STYLE_INFO[stile].titoloDefault : '',
        heroSubtitle: stile ? testo('heroSubtitle') : '',
        sections: Object.fromEntries(sezioni.map((sz, i) => [sz.id || `s${i}`, { name: sz.name, note: sz.note ?? '' }])),
        items: Object.fromEntries(sezioni.flatMap((sz, i) => sz.items.map((it, j) => [it.id || `${sz.id || `s${i}`}-${j}`, { name: it.name, description: it.description ?? '' }]))),
      };
      const nuove = await traduciMenu(testi, lingue);
      set('translations', { ...traduzioni, ...nuove });
      setLingueScelte([]);
      // Dopo la traduzione l'anteprima passa alla prima lingua nuova: si vede subito il risultato.
      const prima = lingue.find((l) => l in nuove);
      if (prima) setLinguaAnteprima(prima);
    } catch (e) {
      setErroreTraduzione(friendlyError(e, 'Traduzione non riuscita.'));
    } finally {
      setTraduzione('idle');
    }
  };
  const rimuoviLingua = (l: string) => {
    const { [l]: _via, ...resto } = traduzioni;
    set('translations', resto);
    if (linguaAnteprima === l) setLinguaAnteprima('');
  };

  /* Un modello sostituisce contenuto e aspetto: prima si azzerano i campi di
     stile, altrimenti restano colori o copertina del modello precedente. */
  const applicaDati = (d: MenuPageData) => {
    const azzera = { style: '', heroTitle: '', heroSubtitle: '', accentColor: '', pillColor: '', nameColor: '', textColor: '', banner: '', bgType: 'color', bgImage: '', translations: {} };
    for (const [k, v] of Object.entries({ ...azzera, ...d })) set(k, v);
    setModelli(false);
    setPiattoAperto(null);
  };
  /* I modelli sono scritti in italiano: passano dalla lingua dell'area riservata. */
  const applicaModello = (id: string) => {
    const t = MENU_TEMPLATES.find((m) => m.id === id);
    if (t) applicaDati(menuTradotto(t.dati, tr, linguaSito));
  };
  const applicaPro = (id: MenuStyle) => {
    const m = MENU_MODELLI_PRO.find((x) => x.id === id);
    if (m) applicaDati(menuTradotto(conFotoAssolute(m.dati, window.location.origin), tr, linguaSito));
  };
  const stile = (dati.style || '') as MenuStyle | '';

  /* Menu nuovo: si parte dal modello Premium già compilato, così il telefono
     mostra subito un menu vero. Non in modifica, né se c'è già qualcosa (bozza
     ripresa dopo il login): il controllo aspetta un giro per leggere i dati aggiornati. */
  const datiRef = useRef(builder.data);
  datiRef.current = builder.data;
  const premiumSeminato = useRef(false);
  useEffect(() => {
    if (modifica || premiumSeminato.current) return;
    premiumSeminato.current = true;
    const t = window.setTimeout(() => {
      const d = datiRef.current;
      const vuoto = !(d.sections as unknown[] | undefined)?.length && !d.style && (!d.venue || d.venue === '');
      if (vuoto) applicaPro('premium');
    }, 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al primo montaggio
  }, []);

  /* ---------------------------------------------------- genera/salva -- */
  const generaEAvanza = async () => {
    if (!pianoConMenu) {
      setBloccata({
        titolo: 'Menu digitale',
        testo: 'Il menu digitale con sezioni, piatti e foto è incluso nei piani a pagamento. Il tuo QR resta modificabile per sempre senza ristampare.',
        motivo: 'piano',
      });
      return;
    }
    const qr = await builder.generate();
    if (qr) setPasso(1);
  };

  const salvaModifiche = async () => {
    if (!qrId) return;
    setSalvataggio('loading');
    setErroreSalva(null);
    try {
      const { mode: _m, ...payload } = builder.data as Record<string, unknown>;
      await changeQrDestination(qrId, payload);
      setSalvataggio('ok');
      onSalvato?.();
    } catch (e) {
      setSalvataggio('error');
      setErroreSalva(friendlyError(e, 'Salvataggio non riuscito.'));
    }
  };

  const PASSI = modifica
    ? [{ label: 'Menu', description: 'Sezioni, piatti, aspetto' }]
    : [
        { label: 'Menu', description: 'Sezioni, piatti, aspetto' },
        { label: 'Personalizza', description: 'Disegno del codice' },
        { label: 'Scarica', description: 'Formato e file' },
      ];

  const layoutConFoto = dati.layout !== 'testo-tab';

  /* Senza account il menu non si crea: niente builder, solo l'invito. */
  if (isGuest && !modifica) {
    return (
      <Card padding="lg" className="mx-auto max-w-[560px] text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-pill bg-yellow-100 text-yellow-600">
          <UtensilsCrossed size={26} />
        </span>
        <h2 className="mt-4 text-display-card text-ink">{tr("Il menu digitale è per gli account DenQr")}</h2>
        <p className="mx-auto mt-2 max-w-[44ch] text-body leading-relaxed text-ink-muted">
          {tr("Sezioni, piatti, prezzi e foto in una pagina che si apre inquadrando il QR, con 6 stili e modifiche illimitate senza ristampare. Accedi o crea un account: il menu è incluso nei piani a pagamento.")}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink to={conRitorno('/registrati', '/genera/menu')} variant="primary" size="lg">{tr("Crea un account")}</ButtonLink>
          <ButtonLink to={conRitorno('/login', '/genera/menu')} variant="outline" size="lg">{tr("Accedi")}</ButtonLink>
        </div>
        <p className="mt-4 text-label text-ink-subtle"><Lock size={12} className="mr-1 inline" aria-hidden />{tr("Disponibile dal piano Starter in su.")}{' '}<a href="/prezzi" className="font-semibold text-indigo-500 hover:underline">{tr("Vedi i piani")}</a></p>
      </Card>
    );
  }

  return (
    <>
      <Card padding="none" radius="card" className="overflow-clip">
        <div ref={inizioRef} className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 md:px-6">
          <Stepper steps={PASSI} current={passo} onStepClick={modifica ? undefined : setPasso} />
          {passo === 0 && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" rounded="input" uppercase={false} className="whitespace-nowrap" iconLeft={<Eye size={14} />} onClick={() => setAnteprimaAperta(true)}>
                {tr("Anteprima")}
              </Button>
              <Button variant="outline" size="sm" rounded="input" uppercase={false} className="whitespace-nowrap" iconLeft={<LayoutTemplate size={14} />} onClick={() => setModelli(true)}>
                {tr("Menu pronti")}
              </Button>
            </div>
          )}
        </div>

        {passo === 0 && !pianoConMenu && !modifica && sessionStatus === 'authenticated' && (
          <div className="border-b border-line px-5 py-3 md:px-6">
            <Alert tone="info">
              {tr("Il menu digitale è incluso nei piani a pagamento: puoi prepararlo qui e vederlo in anteprima, per generare il QR")}{' '}
              <a href="/prezzi" className="font-semibold underline">{tr("passa a un piano")}</a>.
            </Alert>
          </div>
        )}

        {passo === 0 && (
          <div className="grid grid-cols-1 gap-6 p-5 md:p-7 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-10">
            {/* ------------------------------ editor a schede ------------------------------ */}
            <div className="min-w-0 lg:min-h-[720px]">
              <div role="tablist" aria-label={tr("Sezioni del menu")} className="grid w-full grid-cols-3 gap-1 rounded-pill border border-line bg-canvas-soft p-1 sm:inline-flex sm:w-auto">
                {([
                  { id: 'menu', label: 'Piatti', n: sezioni.reduce((a, x) => a + x.items.length, 0) },
                  { id: 'aspetto', label: 'Aspetto', n: 0 },
                  { id: 'info', label: 'Contatti e lingue', corto: 'Contatti', n: 0 },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={scheda === t.id}
                    onClick={() => setScheda(t.id)}
                    className={cn(
                      'flex min-h-10 items-center justify-center gap-1.5 rounded-pill px-2 text-body font-semibold whitespace-nowrap transition-colors sm:gap-2 sm:px-5',
                      scheda === t.id ? 'bg-ink text-white' : 'text-ink hover:bg-surface',
                    )}
                  >
                    {'corto' in t ? (<><span className="sm:hidden">{tr(t.corto)}</span><span className="hidden sm:inline">{tr(t.label)}</span></>) : tr(t.label)}
                    {t.n > 0 && (
                      <span className={cn('min-w-5 rounded-pill px-1.5 text-center text-label font-bold', scheda === t.id ? 'bg-yellow-500 text-ink' : 'bg-surface text-ink')}>{t.n}</span>
                    )}
                  </button>
                ))}
              </div>

              {scheda === 'menu' && (
                <div className="mt-6 space-y-8">
                  <Riquadro titolo={tr("Il tuo locale")}>
                    <Campo etichetta={tr("Nome del locale")} valore={testo('venue')} onChange={(v) => set('venue', v)} placeholder={tr("Es. Pizzeria Vesuvio")} />
                    <Campo etichetta={tr("Sottotitolo (facoltativo)")} valore={testo('description')} onChange={(v) => set('description', v)} placeholder={tr("Es. Forno a legna dal 1985")} />
                    {stile && (
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input label={tr("Titolo della copertina")} value={testo('heroTitle')} onChange={(e) => set('heroTitle', e.target.value)} placeholder={MENU_STYLE_INFO[stile].titoloDefault} maxLength={60} />
                        <Input label={tr("Riga sotto il titolo")} value={testo('heroSubtitle')} onChange={(e) => set('heroSubtitle', e.target.value)} placeholder={tr("Es. Tradizione italiana")} maxLength={80} />
                      </div>
                    )}
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Immagine
                        etichetta={tr("Logo")}
                        url={testo('logo')}
                        caricando={caricando === 'logo'}
                        onFile={(f) => void carica(f, 'logo', (u) => set('logo', u))}
                        onRimuovi={() => set('logo', '')}
                      />
                      <Immagine
                        etichetta={stile ? tr("Foto di copertina") : tr("Banner in alto")}
                        url={testo('banner')}
                        largo
                        caricando={caricando === 'banner'}
                        onFile={(f) => void carica(f, 'banner', (u) => set('banner', u))}
                        onRimuovi={() => set('banner', '')}
                      />
                    </div>
                    {erroreFoto && <p className="mt-2 text-label text-red-500">{tr(erroreFoto)}</p>}
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block text-label font-semibold text-ink">
                        {tr("Valuta")}
                        <select value={testo('currency') || 'EUR'} onChange={(e) => set('currency', e.target.value)}
                          className="mt-1 h-10 w-full rounded-input border border-line-strong bg-white px-2.5 text-label font-normal outline-none focus:border-indigo-500">
                          {MENU_CURRENCIES.map((c) => <option key={c.code} value={c.code}>{tr(c.label)}</option>)}
                        </select>
                      </label>
                      <div>
                        <p className="text-label font-semibold text-ink">{tr("Prezzi mostrati come")}</p>
                        <Segmento
                          valore={testo('currencyStyle') || 'symbol'}
                          opzioni={[{ id: 'symbol', label: '€ 9,50' }, { id: 'code', label: 'EUR 9,50' }]}
                          onChange={(v) => set('currencyStyle', v)}
                        />
                      </div>
                    </div>
                  </Riquadro>
                  <Riquadro titolo={tr("Sezioni e piatti")}>
                    {strumenti?.ai && (
                      <div className="mb-3 rounded-input border border-dashed border-indigo-500/40 bg-indigo-100/30 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-label font-semibold text-ink">
                            <ScanLine size={15} className="text-indigo-500" aria-hidden />
                            {tr("Hai già il menu su carta?")}
                          </div>
                          <label className={cn('flex h-8 cursor-pointer items-center gap-1.5 rounded-pill bg-indigo-500 px-3 text-label font-bold text-white transition-colors hover:bg-indigo-600', scansione === 'loading' && 'pointer-events-none opacity-60')}>
                            <Sparkles size={13} aria-hidden />
                            {scansione === 'loading' ? tr("Leggo il menu…") : tr("Importa da foto o PDF")}
                            <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only"
                              onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importaDaFile(f); }} />
                          </label>
                        </div>
                        <p className="mt-1.5 text-label text-ink-muted">{tr("Fotografa il menu o carica il PDF: sezioni, piatti, prezzi e descrizioni vengono compilati da soli. Poi li correggi qui.")}</p>
                        {erroreScan && <p className="mt-1.5 text-label text-red-500">{tr(erroreScan)}</p>}
                      </div>
                    )}
                    <ElencoSezioni
                      sezioni={sezioni}
                      conFoto={(stile ? true : layoutConFoto) && dati.showItemPhotos !== false}
                      prezzo={(p) => formattaPrezzo(p, dati.currency, dati.currencyStyle)}
                      onApriPiatto={(sid, iid) => setPiattoAperto({ sid, iid })}
                      onModificaSezione={setSezioneModifica}
                      onAggiungiPiatto={aggiungiPiatto}
                      onSposta={(i, v) => setSezioni(sposta(sezioni, i, v))}
                      onSpostaPiatto={(sid, j, v) => { const sz = sezioni.find((x) => x.id === sid); if (sz) aggiornaSezione(sid, { items: sposta(sz.items, j, v) }); }}
                    />
                    <Button variant="outline" size="md" rounded="input" uppercase={false} className="mt-3 w-full" iconLeft={<Plus size={16} />} onClick={aggiungiSezione}>
                      {tr("Aggiungi sezione")}
                    </Button>
                  </Riquadro>
                </div>
              )}

              {scheda === 'aspetto' && (
                <div className="mt-6 space-y-8">
                  <Riquadro titolo={tr("Stile")}>
                    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {MENU_STYLES.map((st) => {
                        const info = MENU_STYLE_INFO[st];
                        const on = stile === st;
                        return (
                          <li key={st}>
                            <button type="button" aria-pressed={on} onClick={() => { set('style', st); set('accentColor', ''); }}
                              className={cn('flex w-full flex-col items-start gap-2 rounded-[16px] border p-3 text-left transition-all',
                                on ? 'border-ink ring-2 ring-yellow-500 ring-offset-1' : 'border-line hover:border-ink')}
                              style={{ background: info.bg }}>
                              <span className="flex gap-1">{info.pallini.map((c) => <span key={c} className="size-4 rounded-pill ring-1 ring-black/15" style={{ background: c }} />)}</span>
                              <span className="font-serif text-[17px] leading-tight font-semibold" style={{ color: info.ink, fontFamily: "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif" }}>{tr(info.nome)}</span>
                            </button>
                          </li>
                        );
                      })}
                      <li>
                        <button type="button" aria-pressed={!stile} onClick={() => set('style', '')}
                          className={cn('flex h-full w-full flex-col items-start justify-center gap-1 rounded-[16px] border bg-surface p-3 text-left transition-all',
                            !stile ? 'border-ink ring-2 ring-yellow-500 ring-offset-1' : 'border-line hover:border-ink')}>
                          <span className="text-label font-bold text-ink">{tr("Personalizzato")}</span>
                          <span className="text-caption text-ink-muted">{tr("Scegli tu disposizione, colori e caratteri")}</span>
                        </button>
                      </li>
                    </ul>
                    {stile && (
                      <div className="mt-4 space-y-3">
                        <div className="max-w-sm">
                          <ColoreEtichetta etichetta={tr("Colore principale (tab e prezzi)")} valore={dati.accentColor || MENU_STYLE_INFO[stile].accent} onChange={(v) => set('accentColor', v)} />
                        </div>
                        <Toggle tone="indigo" checked={dati.showItemPhotos ?? true} onChange={(v) => set('showItemPhotos', v)} label={tr("Foto dei piatti")} />
                        <Toggle tone="indigo" checked={dati.showLogo ?? true} onChange={(v) => set('showLogo', v)} label={tr("Mostra il logo")} />
                        <p className="text-label text-ink-muted">{tr("La barra in basso mostra da sola Chiama, Mappa e Lingua quando li compili in “Contatti e lingue”.")}</p>
                      </div>
                    )}
                  </Riquadro>
                  {!stile && (<>
                  <Riquadro titolo={tr("Disposizione")}>
                    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {MENU_LAYOUTS.map((l) => (
                        <li key={l}>
                          <button type="button" onClick={() => set('layout', l)} aria-pressed={dati.layout === l}
                            className={cn('flex h-full w-full flex-col items-start gap-1 rounded-[16px] border bg-surface p-3 text-left transition-all',
                              dati.layout === l ? 'border-ink ring-2 ring-yellow-500 ring-offset-1' : 'border-line hover:border-ink')}>
                            <MiniLayout id={l} />
                            <span className="text-label font-bold text-ink">{tr(LAYOUT_LABEL[l].nome)}</span>
                            <span className="text-caption text-ink-muted">{tr(LAYOUT_LABEL[l].nota)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {layoutConFoto && (
                      <div className="mt-3 space-y-2">
                        <Toggle tone="indigo" checked={dati.showItemPhotos ?? true} onChange={(v) => set('showItemPhotos', v)} label={tr("Foto dei piatti")} />
                        <Toggle tone="indigo" checked={dati.showSectionPhotos ?? true} onChange={(v) => set('showSectionPhotos', v)} label={tr("Foto delle sezioni")} />
                      </div>
                    )}
                  </Riquadro>
                  <Riquadro titolo={tr("Colori e caratteri")}>
                    <p className="text-label font-semibold text-ink">{tr("Sfondo")}</p>
                    <Segmento valore={dati.bgType ?? 'color'} opzioni={[{ id: 'color', label: 'Colore' }, { id: 'image', label: 'Immagine' }]} onChange={(v) => set('bgType', v)} />
                    {dati.bgType === 'image' ? (
                      <div className="mt-2">
                        <Immagine etichetta={tr("Immagine di sfondo")} url={testo('bgImage')} largo caricando={caricando === 'bg'}
                          onFile={(f) => void carica(f, 'bg', (u) => set('bgImage', u))} onRimuovi={() => set('bgImage', '')} />
                      </div>
                    ) : (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {SFONDI.map((c) => (
                          <button key={c} type="button" title={c} aria-label={tr("Sfondo {v}", { v: c })} onClick={() => set('bgColor', c)}
                            className={cn('size-7 rounded-pill border-2 transition-transform hover:scale-110', dati.bgColor?.toUpperCase() === c ? 'border-indigo-500' : 'border-line-strong')}
                            style={{ background: c }} />
                        ))}
                        <Colore valore={dati.bgColor || '#FFFFFF'} onChange={(v) => set('bgColor', v)} compatto />
                      </div>
                    )}

                    <div className="mt-4 max-w-sm">
                      <ColoreEtichetta etichetta={tr("Colore principale (titoli e prezzi)")} valore={dati.accentColor || '#D62828'} onChange={(v) => set('accentColor', v)} />
                    </div>
                    <p className="mt-4 text-label font-semibold text-ink">{tr("Carattere")}</p>
                    <Segmento valore={dati.font ?? 'morbido'} opzioni={MENU_FONTS.map((f) => ({ id: f, label: FONT_LABEL[f] }))} onChange={(v) => set('font', v)} />
                    <details className="group mt-6 rounded-[18px] border border-line">
                      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-body font-semibold text-ink [&::-webkit-details-marker]:hidden">
                        {tr("Altre opzioni")}
                        <ChevronDown size={18} className="text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
                      </summary>
                      <div className="border-t border-line p-4">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                            <ColoreEtichetta etichetta={tr("Tab attivo")} valore={dati.pillColor || dati.accentColor || '#D62828'} onChange={(v) => set('pillColor', v)} />
                      <ColoreEtichetta etichetta={tr("Nome del locale")} valore={dati.nameColor || '#1C1917'} onChange={(v) => set('nameColor', v)} />
                      <ColoreEtichetta etichetta={tr("Testo dei piatti")} valore={dati.textColor || '#1C1917'} onChange={(v) => set('textColor', v)} />
                    </div>
                    <button type="button" onClick={() => { set('nameColor', ''); set('textColor', ''); set('pillColor', ''); }}
                      className="mt-1.5 text-label font-semibold text-ink-muted hover:text-ink">
                      {tr("Colori del testo automatici")}
                    </button>

                    <p className="mt-3 text-label font-semibold text-ink">{tr("Dimensione testo")}</p>
                    <Segmento valore={dati.textSize ?? 'm'} opzioni={[{ id: 's', label: 'Piccolo' }, { id: 'm', label: 'Medio' }, { id: 'l', label: 'Grande' }]} onChange={(v) => set('textSize', v)} />
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-label font-semibold text-ink">{tr("Forma del logo")}</p>
                        <Segmento valore={dati.logoShape ?? 'cerchio'} opzioni={MENU_SHAPES.map((s) => ({ id: s, label: SHAPE_LABEL[s] }))} onChange={(v) => set('logoShape', v)} />
                      </div>
                      <div>
                        <p className="text-label font-semibold text-ink">{tr("Forma delle foto")}</p>
                        <Segmento valore={dati.photoShape ?? 'arrotondato'} opzioni={MENU_SHAPES.map((s) => ({ id: s, label: SHAPE_LABEL[s] }))} onChange={(v) => set('photoShape', v)} />
                      </div>
                    </div>
                    <Toggle tone="indigo" className="mt-3" checked={dati.showLogo ?? true} onChange={(v) => set('showLogo', v)} label={tr("Mostra il logo")} />
                                        </div>
                    </details>
</Riquadro>
                  </>)}
                </div>
              )}

              {scheda === 'info' && (
                <div className="mt-6 space-y-8">
                  <Riquadro titolo={tr("Contatti e social")}>
                    <p className="mb-2 text-label text-ink-muted">{tr("Compaiono come icone in alto a destra. Solo quelli compilati.")}</p>
                    <div className="mt-4 first:mt-0"><CampoTelefono label={tr("Telefono")} value={testo('phone')} onChange={(v) => set('phone', v)} placeholder="+39 02 1234 5678" /></div>
                    <div className="mt-4"><CampoTelefono label={tr("WhatsApp")} value={testo('whatsapp')} onChange={(v) => set('whatsapp', v)} placeholder="+39 333 123 4567" /></div>
                    <Campo etichetta={tr("Posizione (link Google Maps)")} valore={testo('maps')} onChange={(v) => set('maps', v)} placeholder={tr("https://maps.app.goo.gl/…")} tipo="url" />
                    <Campo etichetta={tr("Sito web")} valore={testo('website')} onChange={(v) => set('website', v)} placeholder={tr("https://…")} tipo="url" />
                    <Campo etichetta={tr("Instagram")} valore={testo('instagram')} onChange={(v) => set('instagram', v)} placeholder={tr("@nomelocale")} />
                    <Campo etichetta={tr("Facebook")} valore={testo('facebook')} onChange={(v) => set('facebook', v)} placeholder={tr("nomepagina o link")} />
                    <Campo etichetta={tr("TikTok")} valore={testo('tiktok')} onChange={(v) => set('tiktok', v)} placeholder={tr("@nomelocale")} />
                  </Riquadro>
                  <Riquadro titolo={tr("Lingue")}>
                    <label className="block text-label font-semibold text-ink">
                      {tr("Lingua del menu")}
                      <select value={linguaMenu} onChange={(e) => { set('language', e.target.value); setLinguaAnteprima(''); }}
                        className="mt-1 h-10 w-full rounded-input border border-line-strong bg-white px-2.5 text-label font-normal outline-none focus:border-indigo-500">
                        {Object.entries(MENU_LANGUAGE_LABEL).map(([c, n]) => <option key={c} value={c}>{tr(n)}</option>)}
                      </select>
                    </label>
                    {Object.keys(traduzioni).length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {Object.keys(traduzioni).map((l) => (
                          <li key={l} className="flex items-center gap-1 rounded-pill border border-green-500/40 bg-green-50 px-2.5 py-1 text-label font-semibold text-green-700">
                            <Check size={12} aria-hidden />
                            {MENU_LANGUAGE_LABEL[l] ?? tr(l)}
                            <button type="button" aria-label={tr("Rimuovi {v}", { v: tr(MENU_LANGUAGE_LABEL[l] ?? l) })} onClick={() => rimuoviLingua(l)} className="ml-0.5 rounded p-0.5 text-green-700/70 hover:text-red-500"><X size={11} /></button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {strumenti?.ai ? (
                      <div className="mt-3">
                        <p className="text-label font-semibold text-ink">{tr("Traduci con l’AI in")}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {Object.entries(MENU_LANGUAGE_LABEL).filter(([c]) => c !== linguaMenu).map(([c, n]) => {
                            const on = lingueScelte.includes(c);
                            return (
                              <button key={c} type="button" aria-pressed={on}
                                onClick={() => setLingueScelte(on ? lingueScelte.filter((x) => x !== c) : [...lingueScelte, c].slice(-6))}
                                className={cn('rounded-pill border px-2.5 py-1 text-label font-semibold transition-colors',
                                  on ? 'border-indigo-500 bg-indigo-100/60 text-indigo-500' : 'border-line bg-white text-ink-muted hover:text-ink')}>
                                {tr(n)}{c in traduzioni ? ' ↻' : ''}
                              </button>
                            );
                          })}
                        </div>
                        <Button variant="primary" size="sm" rounded="input" uppercase={false} className="mt-2.5" iconLeft={<Languages size={14} />}
                          loading={traduzione === 'loading'} disabled={lingueScelte.length === 0 || sezioni.length === 0} onClick={() => void traduci(lingueScelte)}>
                          {traduzione === 'loading' ? tr("Traduco…") : `${tr("Traduci")}${lingueScelte.length > 0 ? ` (${lingueScelte.length})` : ''}`}
                        </Button>
                        <p className="mt-1.5 text-label text-ink-muted">{tr("Chi scansiona vede un selettore in alto e il menu si apre già nella lingua del suo telefono. Dopo aver cambiato i piatti, ritraduci (↻).")}</p>
                        {erroreTraduzione && <p className="mt-1.5 text-label text-red-500">{tr(erroreTraduzione)}</p>}
                      </div>
                    ) : (
                      <p className="mt-2 text-label text-ink-muted">{tr("La traduzione automatica non è attiva su questo server.")}</p>
                    )}
                  </Riquadro>
                </div>
              )}
            </div>

            {/* ------------------------------ anteprima del telefono ------------------------------ */}
            <div className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
              <MenuPreview dati={datiAnteprima} larghezza={340} altezza={600} />
              <SelettoreLingua base={linguaMenu} lingue={Object.keys(traduzioni)} valore={linguaAnteprima || linguaMenu} onScegli={(l) => setLinguaAnteprima(l === linguaMenu ? '' : l)} />
              <p className="mt-3 text-center text-label text-ink-subtle">{tr("Il menu che si apre inquadrando il codice. Tocca i tab e le copertine.")}</p>
            </div>

          </div>
        )}

        {passo > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] lg:divide-x lg:divide-y-0">
            <div className="p-5 md:p-6">
              {passo === 1 && (
                <>
                  <h2 className="text-[17px] font-bold text-ink">{tr("Personalizza il tuo QR Code")}</h2>
                  <div className="mt-6">
                    <QrCustomizer design={builder.design} onChange={builder.updateDesign} layout="tabs" title={null} />
                  </div>
                  <Navigazione indietro={() => setPasso(0)} avanti={() => setPasso(2)} etichetta={tr("Vai al download")} />
                </>
              )}
              {passo === 2 && (
                <>
                  <h2 className="text-[17px] font-bold text-ink">{tr("Scarica il tuo QR Code")}</h2>
                  {builder.result?.shortUrl && (
                    <p className="mt-4 rounded-input bg-canvas px-3.5 py-2.5 text-label text-ink-muted">
                      {tr("Link del menu:")}{' '}<span className="font-semibold text-ink">{builder.result.shortUrl}</span>
                    </p>
                  )}
                  <fieldset className="mt-5 flex flex-wrap items-center gap-4">
                    <legend className="sr-only">{tr("Formato")}</legend>
                    {FORMATI.map((f) => (
                      <label key={f} className="flex cursor-pointer items-center gap-1.5 text-label font-semibold text-ink uppercase">
                        <input type="radio" name={`${uid}-fmt`} checked={formato === f} onChange={() => setFormato(f)} className="size-4 accent-indigo-500" />
                        {tr(f)}
                      </label>
                    ))}
                  </fieldset>
                  <Button variant="dark" size="md" rounded="input" className="mt-5" loading={builder.downloading === formato} iconLeft={<Download size={15} />}
                    onClick={() => (isGuest ? setScaricaUpsellOpen(true) : void builder.download(formato, 1024, true))}>
                    {tr("Scarica QR Code")}
                  </Button>
                  <p role="status" className="mt-2 min-h-4 text-label text-green-500">{builder.lastDownload && tr('File pronto: {file}', { file: builder.lastDownload })}</p>
                  <p className="mt-4 text-label text-ink-muted">
                    {tr("Il menu lo cambi quando vuoi dalla dashboard: il QR stampato resta valido.")}
                  </p>
                  <Navigazione indietro={() => setPasso(1)} />
                </>
              )}
            </div>
            <div className="border-t border-line p-5 lg:border-t-0 md:p-6">
              <div className="lg:sticky lg:top-24">
                <h2 className="text-center text-body-lg font-bold tracking-[0.02em] text-ink uppercase">{tr("Anteprima")}</h2>
                <div className="mt-6 flex justify-center">
                  <QrPreview payload={builder.result?.content ?? builder.livePayload} design={builder.design} size={200} loading={builder.status === 'loading'} />
                </div>
              </div>
            </div>
          </div>
        )}

        {passo === 0 && (
          <div className="border-t border-line px-5 py-4 md:px-6">
            {builder.status === 'error' && builder.error && <Alert tone="error" className="mb-4">{builder.error}</Alert>}
            {erroreSalva && <Alert tone="error" className="mb-4">{tr(erroreSalva)}</Alert>}
            <div className="flex flex-wrap items-center gap-3">
              {modifica ? (
                <>
                  <Button variant="primary" size="md" loading={salvataggio === 'loading'} onClick={() => void salvaModifiche()} iconRight={<Check size={15} strokeWidth={2.5} />}>
                    {tr("Salva le modifiche")}
                  </Button>
                  {salvataggio === 'ok' && (
                    <span className="flex items-center gap-1.5 text-label font-semibold text-green-500"><Check size={15} strokeWidth={3} />{' '}{tr("Menu aggiornato: chi scansiona vede già la nuova versione")}</span>
                  )}
                </>
              ) : (
                <>
                  <Button variant="primary" size="md" loading={builder.status === 'loading'} onClick={() => void generaEAvanza()} iconRight={<ArrowRight size={15} strokeWidth={2.5} />}>
                    {tr("Genera il QR del menu")}
                  </Button>
                  {builder.status === 'success' ? (
                    <span className="flex items-center gap-1.5 text-label font-semibold text-green-500"><Check size={15} strokeWidth={3} />{' '}{tr("QR Code generato")}</span>
                  ) : (
                    <p className="flex items-start gap-1.5 text-label leading-snug text-ink-muted">
                      <Info size={14} className="mt-px shrink-0 text-indigo-500" aria-hidden />
                      {tr("Il menu è un QR dinamico: cambi prezzi e piatti quando vuoi, senza ristampare il codice.")}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Spazio sotto l'editor: il pulsante flottante dell'anteprima non deve coprire "Salva". */}
      {passo === 0 && <div aria-hidden className="h-16 lg:hidden" />}

      {/* Anteprima in finestra: su telefono è l'unico modo di vedere il menu mentre lo scrivi. */}
      {passo === 0 && !anteprimaAperta && (
        <button
          type="button"
          onClick={() => setAnteprimaAperta(true)}
          className="fixed right-4 bottom-24 z-30 flex h-12 items-center gap-2 rounded-pill bg-ink px-5 text-body font-semibold text-white shadow-pop transition-transform active:scale-95 lg:hidden"
        >
          <Eye size={17} aria-hidden />{' '}{tr("Anteprima")}
        </button>
      )}
      <Modal open={anteprimaAperta} onClose={() => setAnteprimaAperta(false)} title={tr("Anteprima del menu")} description={tr("Come lo vede chi inquadra il codice. Tocca i tab e i piatti per provarlo.")} size="sm">
        <div className="flex justify-center pb-2">
          <MenuPreview dati={datiAnteprima} larghezza={340} altezza={620} />
        </div>
        <SelettoreLingua base={linguaMenu} lingue={Object.keys(traduzioni)} valore={linguaAnteprima || linguaMenu} onScegli={(l) => setLinguaAnteprima(l === linguaMenu ? '' : l)} />
      </Modal>

      <Modal open={modelli} onClose={() => setModelli(false)} title={tr("Menu pronti")} description={tr("Scegli un modello: contenuti, foto e stile si applicano subito e poi cambi quello che vuoi. Sostituisce il menu attuale.")} size="lg">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {MENU_MODELLI_PRO.map((m) => {
            const info = MENU_STYLE_INFO[m.id];
            return (
              <li key={m.id}>
                <button type="button" onClick={() => applicaPro(m.id)} className="group block w-full text-center" aria-label={tr("Usa il modello {v}", { v: tr(m.nome) })}>
                  <MiniMenu dati={m.dati} />
                  <span className="mt-2.5 block text-[17px] leading-tight font-semibold text-ink" style={{ fontFamily: "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif" }}>{tr(m.nome)}</span>
                  <span className="mt-1.5 flex justify-center gap-1.5" aria-hidden>
                    {info.pallini.map((c) => <span key={c} className="size-3.5 rounded-pill ring-1 ring-black/15" style={{ background: c }} />)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <details className="group mt-6 rounded-[18px] border border-line">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-body font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {tr("Altri modelli per tipo di locale")}
            <ChevronDown size={18} className="text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-6 border-t border-line p-4 sm:grid-cols-3">
            {MENU_TEMPLATES.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => applicaModello(t.id)} className="group block w-full text-center" aria-label={tr("Usa il modello {v}", { v: tr(t.nome) })}>
                  <MiniMenu dati={t.dati} />
                  <span className="mt-2.5 block text-body font-bold text-ink">{tr(t.nome)}</span>
                  <span className="mt-0.5 block text-label text-ink-muted">{tr(t.descrizione)}</span>
                </button>
              </li>
            ))}
          </ul>
        </details>
      </Modal>

      <PiattoDialog
        sezioni={sezioni}
        aperto={piattoAperto}
        onClose={chiudiPiatto}
        valuta={MENU_CURRENCIES.find((c) => c.code === (dati.currency || 'EUR'))?.symbol ?? '€'}
        conFoto={(stile ? true : layoutConFoto) && dati.showItemPhotos !== false}
        caricando={caricando}
        onAggiorna={aggiornaPiatto}
        onElimina={(sid, iid) => { const sz = sezioni.find((x) => x.id === sid); if (sz) aggiornaSezione(sid, { items: sz.items.filter((x) => x.id !== iid) }); setPiattoAperto(null); }}
        onFoto={(sid, iid, f) => void carica(f, `it-${iid}`, (u) => aggiornaPiatto(sid, iid, { photo: u }))}
        onStock={strumenti?.stock ? (sid, iid, q) => setStock({ ricerca: q, applica: (u) => aggiornaPiatto(sid, iid, { photo: u }) }) : undefined}
      />
      <SezioneDialog
        sezione={sezioni.find((x) => x.id === sezioneModifica) ?? null}
        conFoto={!stile && layoutConFoto && dati.showSectionPhotos !== false}
        caricando={caricando}
        onClose={() => { const sz = sezioni.find((x) => x.id === sezioneModifica); if (sz && !sz.name.trim() && sz.items.length === 0) setSezioni(sezioni.filter((x) => x.id !== sz.id)); setSezioneModifica(null); }}
        onAggiorna={(patch) => sezioneModifica && aggiornaSezione(sezioneModifica, patch)}
        onElimina={() => { setSezioni(sezioni.filter((x) => x.id !== sezioneModifica)); setSezioneModifica(null); }}
        onFoto={(f) => sezioneModifica && void carica(f, `sec-${sezioneModifica}`, (u) => aggiornaSezione(sezioneModifica, { photo: u }))}
      />

      <StockFotoModal open={Boolean(stock)} ricercaIniziale={stock?.ricerca ?? ''} onClose={() => setStock(null)} onScegli={(u) => stock?.applica(u)} />

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />
      <SalvaDashboardUpsell motivo="scarica" open={scaricaUpsellOpen} onClose={() => setScaricaUpsellOpen(false)} />
    </>
  );
}

/* ------------------------------------------------------------- pezzi -- */

/** Una sezione dell'editor: titolo e contenuto, senza riquadri annidati. */
function Riquadro({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  const tr = useT();
  return (
    <section>
      <h2 className="mb-3 text-body-lg font-bold text-ink">{tr(titolo)}</h2>
      {children}
    </section>
  );
}

function Campo({ etichetta, valore, onChange, placeholder, tipo = 'text' }: { etichetta: string; valore: string; onChange: (v: string) => void; placeholder?: string; tipo?: string }) {
  const tr = useT();
  return (
    <Input containerClassName="mt-4 first:mt-0" label={tr(etichetta)} type={tipo} value={valore} onChange={(e) => onChange(e.target.value)} placeholder={tr(placeholder)} />
  );
}

function Segmento({ valore, opzioni, onChange }: { valore: string; opzioni: { id: string; label: string }[]; onChange: (v: string) => void }) {
  const tr = useT();
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {opzioni.map((o) => (
        <button key={o.id} type="button" aria-pressed={valore === o.id} onClick={() => onChange(o.id)}
          className={cn('rounded-pill border px-2.5 py-1 text-label font-semibold transition-colors',
            valore === o.id ? 'border-navy-900 bg-navy-900 text-white' : 'border-line bg-white text-ink-muted hover:text-ink')}>
          {tr(o.label)}
        </button>
      ))}
    </div>
  );
}

function Immagine({ etichetta, url, largo, caricando, onFile, onRimuovi }: { etichetta: string; url: string; largo?: boolean; caricando: boolean; onFile: (f: File) => void; onRimuovi: () => void }) {
  const tr = useT();
  return (
    <div>
      <p className="text-label font-semibold text-ink">{tr(etichetta)}</p>
      <div className="mt-1 flex items-center gap-2">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- immagine caricata
          <img src={url} alt="" aria-hidden className={cn('shrink-0 rounded-input object-cover', largo ? 'h-10 w-20' : 'size-10')} />
        ) : (
          <span className={cn('flex shrink-0 items-center justify-center rounded-input border border-dashed border-line-strong text-ink-subtle', largo ? 'h-10 w-20' : 'size-10')}>
            <ImageIcon size={16} aria-hidden />
          </span>
        )}
        <label className={cn('flex h-10 cursor-pointer items-center justify-center rounded-pill border border-ink bg-surface px-4 text-body font-semibold text-ink transition-colors hover:bg-canvas-soft', caricando && 'pointer-events-none opacity-60')}>
          {caricando ? tr("Carico…") : url ? tr("Cambia") : tr("Carica")}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
        </label>
        {url && (
          <button type="button" onClick={onRimuovi} aria-label={tr("Rimuovi {v}", { v: tr(etichetta) })} className="rounded p-1 text-ink-muted hover:text-red-500"><Trash2 size={14} /></button>
        )}
      </div>
    </div>
  );
}

function Colore({ valore, onChange, compatto }: { valore: string; onChange: (v: string) => void; compatto?: boolean }) {
  const tr = useT();
  if (compatto) {
    return (
      <label className="flex size-7 cursor-pointer items-center justify-center rounded-pill border-2 border-dashed border-line-strong text-body font-bold text-ink-muted" title={tr("Colore personalizzato")}>
        +<input type="color" value={valore} onChange={(e) => onChange(e.target.value)} className="sr-only" />
      </label>
    );
  }
  return (
    <div className="flex items-center gap-2.5 rounded-input border border-line-strong bg-white px-3 py-2">
      <label className="size-6 shrink-0 cursor-pointer rounded-[4px] border border-line-strong" style={{ background: valore }}>
        <input type="color" value={valore} onChange={(e) => onChange(e.target.value)} className="sr-only" />
      </label>
      <input type="text" value={valore} onChange={(e) => onChange(e.target.value)} spellCheck={false} aria-label={tr("Colore in esadecimale")}
        className="w-full min-w-0 border-0 bg-transparent text-label font-medium text-ink outline-none" />
    </div>
  );
}

function ColoreEtichetta({ etichetta, valore, onChange }: { etichetta: string; valore: string; onChange: (v: string) => void }) {
  const tr = useT();
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-input border border-line bg-white px-2.5 py-2">
      <span className="size-6 shrink-0 rounded-[4px] border border-line-strong" style={{ background: valore }} />
      <span className="text-label font-semibold text-ink">{tr(etichetta)}</span>
      <input type="color" value={valore} onChange={(e) => onChange(e.target.value)} className="sr-only" />
    </label>
  );
}

/** Miniatura schematica di un layout. */
function MiniLayout({ id }: { id: MenuLayout }) {
  const b = 'rounded-[2px] bg-ink-subtle/50';
  const f = 'rounded-[2px] bg-indigo-500/40';
  switch (id) {
    case 'testo-tab':
      return <span className="grid w-full gap-1"><span className="flex gap-1"><span className={cn(b, 'h-1.5 w-5')} /><span className={cn(b, 'h-1.5 w-4 opacity-40')} /></span><span className={cn(b, 'h-1 w-10')} /><span className={cn(b, 'h-1 w-8')} /><span className={cn(b, 'h-1 w-9')} /></span>;
    case 'lista-foto-sezione':
      return <span className="flex w-full gap-1.5"><span className="grid flex-1 gap-1"><span className={cn(b, 'h-1 w-8')} /><span className={cn(b, 'h-1 w-6')} /><span className={cn(b, 'h-1 w-7')} /></span><span className={cn(f, 'size-6')} /></span>;
    case 'card-scorrimento':
      return <span className="flex w-full gap-1">{[0, 1, 2].map((i) => <span key={i} className={cn(f, 'h-7 w-6 shrink-0')} />)}</span>;
    case 'copertine':
      return <span className="grid w-full gap-1"><span className={cn(f, 'h-3 w-full')} /><span className={cn(f, 'h-3 w-full')} /></span>;
    case 'tab-foto-sinistra':
      return <span className="grid w-full gap-1"><span className="flex gap-1"><span className={cn(b, 'h-1.5 w-5')} /><span className={cn(b, 'h-1.5 w-4 opacity-40')} /></span>{[0, 1].map((i) => <span key={i} className="flex gap-1"><span className={cn(f, 'size-3')} /><span className="grid flex-1 gap-0.5"><span className={cn(b, 'h-1 w-8')} /><span className={cn(b, 'h-1 w-5')} /></span></span>)}</span>;
    case 'griglia':
    default:
      return <span className="grid w-full grid-cols-2 gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className={cn(f, 'h-4 w-full')} />)}</span>;
  }
}

function Navigazione({ indietro, avanti, etichetta = 'Avanti' }: { indietro: () => void; avanti?: () => void; etichetta?: string }) {
  const tr = useT();
  return (
    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-5">
      <Button variant="outline" size="md" rounded="input" uppercase={false} onClick={indietro} iconLeft={<ArrowLeft size={15} strokeWidth={2.5} />}>{tr("Indietro")}</Button>
      {avanti && (
        <Button variant="primary" size="md" onClick={avanti} iconRight={<ArrowRight size={15} strokeWidth={2.5} />}>{tr(etichetta)}</Button>
      )}
    </div>
  );
}

/* ---------------------------------------------------- editor dei piatti -- */

/**
 * Sezioni e piatti come li vede il cliente: righe leggibili (foto, nome,
 * descrizione, prezzo). Si tocca un piatto per modificarlo in una finestra,
 * invece di avere decine di campi aperti tutti insieme.
 */
function ElencoSezioni({
  sezioni, conFoto, prezzo, onApriPiatto, onModificaSezione, onAggiungiPiatto, onSposta, onSpostaPiatto,
}: {
  sezioni: MenuSectionData[];
  conFoto: boolean;
  prezzo: (p?: string) => string;
  onApriPiatto: (sid: string, iid: string) => void;
  onModificaSezione: (sid: string) => void;
  onAggiungiPiatto: (sid: string) => void;
  onSposta: (i: number, verso: -1 | 1) => void;
  onSpostaPiatto: (sid: string, j: number, verso: -1 | 1) => void;
}) {
  const tr = useT();
  if (sezioni.length === 0) {
    return (
      <div className="rounded-[18px] border border-dashed border-line-strong bg-canvas-soft px-5 py-8 text-center">
        <UtensilsCrossed size={22} className="mx-auto text-ink-subtle" aria-hidden />
        <p className="mx-auto mt-2 max-w-[40ch] text-body text-ink-muted">
          {tr("Crea la prima sezione (es. Antipasti, Pizze, Bibite) e aggiungi i piatti. Oppure parti da un menu pronto.")}
        </p>
      </div>
    );
  }
  return (
    <ul className="space-y-4">
      {sezioni.map((s, i) => (
        <li key={s.id} className="overflow-hidden rounded-[18px] border border-line bg-white">
          <div className="flex items-center gap-3 border-b border-line bg-canvas-soft/60 px-4 py-3">
            <button type="button" onClick={() => onModificaSezione(s.id!)} className="group flex min-w-0 flex-1 items-center gap-2 text-left">
              <span className="min-w-0">
                <span className="block truncate text-body-lg font-bold text-ink">{s.name || tr("Sezione senza nome")}</span>
                {s.note && <span className="block truncate text-label text-ink-muted">{s.note}</span>}
              </span>
              <Pencil size={14} className="shrink-0 text-ink-subtle transition-colors group-hover:text-ink" aria-hidden />
            </button>
            <span className="shrink-0 text-label text-ink-subtle">{s.items.length} {s.items.length === 1 ? tr("piatto") : tr("piatti")}</span>
            <span className="flex shrink-0">
              <button type="button" aria-label={tr("Sposta la sezione su")} disabled={i === 0} onClick={() => onSposta(i, -1)} className="rounded p-1.5 text-ink-muted hover:text-ink disabled:opacity-25"><ChevronUp size={16} /></button>
              <button type="button" aria-label={tr("Sposta la sezione giù")} disabled={i === sezioni.length - 1} onClick={() => onSposta(i, 1)} className="rounded p-1.5 text-ink-muted hover:text-ink disabled:opacity-25"><ChevronDown size={16} /></button>
            </span>
          </div>
          <ul>
            {s.items.map((it, j) => (
              <li key={it.id} className="group/riga flex items-center border-b border-line last:border-b-0">
                <button type="button" onClick={() => onApriPiatto(s.id!, it.id!)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-canvas-soft">
                  {conFoto && (
                    it.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element -- foto caricata
                      <img src={it.photo} alt="" aria-hidden className="size-12 shrink-0 rounded-[12px] object-cover" />
                    ) : (
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-[12px] border border-dashed border-line-strong text-ink-subtle"><ImageIcon size={16} aria-hidden /></span>
                    )
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={cn('truncate text-body font-semibold', it.name ? 'text-ink' : 'text-ink-subtle')}>{it.name || tr("Piatto senza nome")}</span>
                      {it.soldOut && <span className="shrink-0 rounded-pill bg-red-100 px-2 py-0.5 text-caption font-bold text-red-600">{tr("Esaurito")}</span>}
                    </span>
                    {it.description && <span className="block truncate text-label text-ink-muted">{it.description}</span>}
                  </span>
                  <span className="shrink-0 text-body font-semibold text-ink tabular-nums">{prezzo(it.price) || '—'}</span>
                </button>
                <span className="flex shrink-0 flex-col pr-2 opacity-60 transition-opacity group-hover/riga:opacity-100">
                  <button type="button" aria-label={tr("Sposta su")} disabled={j === 0} onClick={() => onSpostaPiatto(s.id!, j, -1)} className="rounded p-0.5 text-ink-muted hover:text-ink disabled:opacity-25"><ChevronUp size={14} /></button>
                  <button type="button" aria-label={tr("Sposta giù")} disabled={j === s.items.length - 1} onClick={() => onSpostaPiatto(s.id!, j, 1)} className="rounded p-0.5 text-ink-muted hover:text-ink disabled:opacity-25"><ChevronDown size={14} /></button>
                </span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => onAggiungiPiatto(s.id!)}
            className="flex w-full items-center justify-center gap-1.5 border-t border-line px-4 py-3 text-body font-semibold text-ink transition-colors hover:bg-canvas-soft">
            <Plus size={16} strokeWidth={2.5} />{' '}{tr("Aggiungi piatto")}
          </button>
        </li>
      ))}
    </ul>
  );
}

function PiattoDialog({
  sezioni, aperto, onClose, valuta, conFoto, caricando, onAggiorna, onElimina, onFoto, onStock,
}: {
  sezioni: MenuSectionData[];
  aperto: { sid: string; iid: string } | null;
  onClose: () => void;
  valuta: string;
  conFoto: boolean;
  caricando: string | null;
  onAggiorna: (sid: string, iid: string, patch: Partial<MenuItemData>) => void;
  onElimina: (sid: string, iid: string) => void;
  onFoto: (sid: string, iid: string, f: File) => void;
  onStock?: (sid: string, iid: string, ricerca: string) => void;
}) {
  const tr = useT();
  const it = aperto ? sezioni.find((s) => s.id === aperto.sid)?.items.find((x) => x.id === aperto.iid) : undefined;
  const nuovo = Boolean(it && !it.name && !it.price);
  const agg = (patch: Partial<MenuItemData>) => aperto && onAggiorna(aperto.sid, aperto.iid, patch);
  return (
    <Modal
      open={Boolean(it)}
      onClose={onClose}
      title={nuovo ? tr("Nuovo piatto") : tr("Modifica piatto")}
      size="md"
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <Button variant="ghost" size="md" rounded="input" uppercase={false} className="text-red-500 hover:text-red-600" iconLeft={<Trash2 size={15} />}
            onClick={() => aperto && onElimina(aperto.sid, aperto.iid)}>{tr("Elimina")}</Button>
          <Button variant="primary" size="md" onClick={onClose} iconRight={<Check size={15} strokeWidth={2.5} />}>{tr("Fatto")}</Button>
        </div>
      }
    >
      {it && aperto && (
        <div className="space-y-4">
          <div className={cn('grid gap-4', conFoto && 'sm:grid-cols-[132px_1fr]')}>
            {conFoto && (
              <div>
                <label className={cn('relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-[18px] border border-dashed border-line-strong bg-canvas-soft text-label font-semibold text-ink-muted transition-colors hover:border-ink',
                  caricando === `it-${it.id}` && 'pointer-events-none opacity-60')}>
                  {it.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- foto caricata
                    <img src={it.photo} alt="" aria-hidden className="absolute inset-0 size-full object-cover" />
                  ) : (
                    <><Upload size={18} aria-hidden />{caricando === `it-${it.id}` ? tr("Carico…") : tr("Aggiungi foto")}</>
                  )}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
                    onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFoto(aperto.sid, aperto.iid, f); }} />
                </label>
                <div className="mt-1.5 flex justify-center gap-3 text-label font-semibold">
                  {it.photo && <button type="button" onClick={() => agg({ photo: '' })} className="text-ink-muted hover:text-red-500">{tr("Rimuovi")}</button>}
                  {onStock && !it.photo && <button type="button" onClick={() => onStock(aperto.sid, aperto.iid, it.name)} className="flex items-center gap-1 text-ink-muted hover:text-ink"><Images size={13} />{' '}{tr("Foto stock")}</button>}
                </div>
              </div>
            )}
            <div className="space-y-3">
              <Input label={tr("Nome del piatto")} value={it.name} data-autofocus onChange={(e) => agg({ name: e.target.value })} placeholder={tr("Es. Tagliatelle al ragù")} maxLength={120} />
              <Input label={tr("Prezzo")} inputMode="decimal" value={it.price ?? ''} onChange={(e) => agg({ price: e.target.value })} placeholder="9,50" maxLength={20}
                iconLeft={<span className="text-body font-semibold text-ink-muted">{tr(valuta)}</span>} />
            </div>
          </div>
          <Textarea label={tr("Descrizione (facoltativa)")} rows={2} value={it.description ?? ''} onChange={(e) => agg({ description: e.target.value })} placeholder={tr("Ingredienti o una riga che lo racconti")} maxLength={240} />
          <div>
            <p className="mb-1.5 text-body font-semibold text-ink">{tr("Etichette")}</p>
            <div className="flex flex-wrap gap-1.5">
              {MENU_TAGS.map((t) => {
                const on = (it.tags ?? []).includes(t);
                return (
                  <button key={t} type="button" aria-pressed={on}
                    onClick={() => agg({ tags: on ? (it.tags ?? []).filter((x) => x !== t) : [...(it.tags ?? []), t].slice(-4) })}
                    className={cn('rounded-pill border px-3 py-1.5 text-label font-semibold transition-colors',
                      on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-muted hover:border-ink hover:text-ink')}>
                    {MENU_TAG_LABEL[t]}
                  </button>
                );
              })}
            </div>
          </div>
          <Toggle tone="indigo" checked={Boolean(it.soldOut)} onChange={(v) => agg({ soldOut: v })} label={tr("Esaurito oggi")} />
        </div>
      )}
    </Modal>
  );
}

function SezioneDialog({
  sezione, conFoto, caricando, onClose, onAggiorna, onElimina, onFoto,
}: {
  sezione: MenuSectionData | null;
  conFoto: boolean;
  caricando: string | null;
  onClose: () => void;
  onAggiorna: (patch: Partial<MenuSectionData>) => void;
  onElimina: () => void;
  onFoto: (f: File) => void;
}) {
  const tr = useT();
  return (
    <Modal
      open={Boolean(sezione)}
      onClose={onClose}
      title={sezione?.name ? tr("Modifica sezione") : tr("Nuova sezione")}
      size="sm"
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <Button variant="ghost" size="md" rounded="input" uppercase={false} className="text-red-500 hover:text-red-600" iconLeft={<Trash2 size={15} />} onClick={onElimina}>
            {tr("Elimina sezione")}
          </Button>
          <Button variant="primary" size="md" onClick={onClose} iconRight={<Check size={15} strokeWidth={2.5} />}>{tr("Fatto")}</Button>
        </div>
      }
    >
      {sezione && (
        <div className="space-y-3">
          <Input label={tr("Nome della sezione")} value={sezione.name} data-autofocus onChange={(e) => onAggiorna({ name: e.target.value })} placeholder={tr("Es. Antipasti")} maxLength={80} />
          <Input label={tr("Nota (facoltativa)")} value={sezione.note ?? ''} onChange={(e) => onAggiorna({ note: e.target.value })} placeholder={tr("Es. Tutte le pizze con farina di tipo 1")} maxLength={160} />
          {conFoto && (
            <Immagine etichetta={tr("Foto della sezione")} url={sezione.photo ?? ''} largo caricando={caricando === `sec-${sezione.id}`} onFile={onFoto} onRimuovi={() => onAggiorna({ photo: '' })} />
          )}
          {sezione.items.length > 0 && <p className="text-label text-ink-muted">{tr("Eliminando la sezione si eliminano anche i suoi")}{' '}{sezione.items.length}{' '}{tr("piatti.")}</p>}
        </div>
      )}
    </Modal>
  );
}

/** Miniatura viva di un modello: il menu vero, rimpicciolito, dentro un telefono. */
function MiniMenu({ dati }: { dati: MenuPageData }) {
  return (
    <span className="relative mx-auto block h-[300px] w-[150px] overflow-hidden rounded-[22px] shadow-card ring-1 ring-line transition-transform duration-300 group-hover:-translate-y-1">
      <span className="pointer-events-none absolute top-0 left-0 block w-[300px] origin-top-left scale-50">
        <MenuPreview dati={dati} altezza={576} />
      </span>
    </span>
  );
}

/** Lingue del menu: cambiano la lingua mostrata nell'anteprima (solo se ci sono traduzioni). */
function SelettoreLingua({ base, lingue, valore, onScegli }: { base: string; lingue: string[]; valore: string; onScegli: (l: string) => void }) {
  const tr = useT();
  if (lingue.length === 0) return null;
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-1.5" role="group" aria-label={tr("Lingua dell’anteprima")}>
      {[base, ...lingue].map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={valore === l}
          onClick={() => onScegli(l)}
          className={cn(
            'rounded-pill border px-3 py-1 text-label font-semibold transition-colors',
            valore === l ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-muted hover:border-ink hover:text-ink',
          )}
        >
          {MENU_LANGUAGE_LABEL[l] ?? l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

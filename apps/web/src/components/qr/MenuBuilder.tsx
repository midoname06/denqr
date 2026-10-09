'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, Download, Image as ImageIcon,
  Images, Info, Languages, LayoutTemplate, Lock, Plus, ScanLine, Sparkles, Trash2, Upload, UtensilsCrossed, X,
} from 'lucide-react';
import {
  MENU_CURRENCIES, MENU_FONTS, MENU_LANGUAGE_LABEL, MENU_LAYOUTS, MENU_SHAPES, MENU_TAGS, MENU_TAG_LABEL,
  type MenuItemData, type MenuLayout, type MenuPageData, type MenuSectionData, type MenuTranslation,
} from '@qrv/core';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { useQrBuilder } from '@/hooks/useQrBuilder';
import { useSession } from '@/hooks/useSession';
import { Card } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Stepper } from '@/components/ui/Stepper';
import { Toggle } from '@/components/ui/Toggle';
import { Input } from '@/components/ui/Field';
import { QrPreview } from './QrPreview';
import { QrCustomizer } from './QrCustomizer';
import { MenuPreview } from './MenuPreview';
import { MENU_TEMPLATES } from './menuTemplates';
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
  const builder = useQrBuilder(type);
  const { status: sessionStatus, me } = useSession({ redirect: false });
  const isGuest = sessionStatus === 'unauthenticated';
  /* Il menu digitale è dei piani a pagamento: il builder si vede, ma il
     QR si genera solo se il piano lo include (lato API vale lo stesso). */
  const pianoConMenu = (me?.entitlements?.features as { menu?: boolean } | undefined)?.menu === true;
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);
  const uid = useId();
  const [passo, setPasso] = useState(0);
  const [formato, setFormato] = useState<DownloadFormat>('png');
  const [scaricaUpsellOpen, setScaricaUpsellOpen] = useState(false);
  const [modelli, setModelli] = useState(false);
  const [caricando, setCaricando] = useState<string | null>(null);
  const [erroreFoto, setErroreFoto] = useState<string | null>(null);
  const [sezioneAperta, setSezioneAperta] = useState<string | null>(null);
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
      sections: sezioni.length > 0 ? sezioni : [{ id: 'esempio', name: 'Prima sezione', items: [{ id: 'e1', name: 'Il primo piatto', price: '9.5', description: 'Aggiungi sezioni e piatti dal pannello a sinistra' }] }],
      language: testo('language') || 'it',
      translations: (builder.data.translations as Record<string, MenuTranslation> | undefined) ?? {},
      bgType: (testo('bgType') || 'color') as 'color' | 'image',
      bgColor: testo('bgColor') || '#FFFFFF',
      bgImage: testo('bgImage'),
      nameColor: testo('nameColor'),
      textColor: testo('textColor'),
      accentColor: testo('accentColor') || '#D62828',
      pillColor: testo('pillColor'),
      font: (testo('font') || 'morbido') as MenuPageData['font'],
      textSize: (testo('textSize') || 'm') as MenuPageData['textSize'],
      logoShape: (testo('logoShape') || 'cerchio') as MenuPageData['logoShape'],
      photoShape: (testo('photoShape') || 'arrotondato') as MenuPageData['photoShape'],
      phone: testo('phone'), whatsapp: testo('whatsapp'), maps: testo('maps'), website: testo('website'),
      facebook: testo('facebook'), instagram: testo('instagram'), tiktok: testo('tiktok'),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dipende da tutto builder.data
    [builder.data],
  );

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
    setSezioneAperta(s.id!);
  };
  const aggiungiPiatto = (sid: string) =>
    aggiornaSezione(sid, { items: [...(sezioni.find((s) => s.id === sid)?.items ?? []), { id: nuovoId('i'), name: '', price: '', description: '', photo: '', soldOut: false, tags: [] }] });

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
      setSezioneAperta(nuove[0]?.id ?? null);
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
        sections: Object.fromEntries(sezioni.map((sz, i) => [sz.id || `s${i}`, { name: sz.name, note: sz.note ?? '' }])),
        items: Object.fromEntries(sezioni.flatMap((sz, i) => sz.items.map((it, j) => [it.id || `${sz.id || `s${i}`}-${j}`, { name: it.name, description: it.description ?? '' }]))),
      };
      const nuove = await traduciMenu(testi, lingue);
      set('translations', { ...traduzioni, ...nuove });
      setLingueScelte([]);
    } catch (e) {
      setErroreTraduzione(friendlyError(e, 'Traduzione non riuscita.'));
    } finally {
      setTraduzione('idle');
    }
  };
  const rimuoviLingua = (l: string) => {
    const { [l]: _via, ...resto } = traduzioni;
    set('translations', resto);
  };

  const applicaModello = (id: string) => {
    const t = MENU_TEMPLATES.find((m) => m.id === id);
    if (!t) return;
    for (const [k, v] of Object.entries(t.dati)) set(k, v);
    setModelli(false);
    setSezioneAperta(null);
  };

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
        <h2 className="mt-4 text-display-card text-ink">Il menu digitale è per gli account DenQr</h2>
        <p className="mx-auto mt-2 max-w-[44ch] text-body leading-relaxed text-ink-muted">
          Sezioni, piatti, prezzi e foto in una pagina che si apre inquadrando il QR, con 6 stili e modifiche illimitate senza ristampare.
          Accedi o crea un account: il menu è incluso nei piani a pagamento.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink to={conRitorno('/registrati', '/genera/menu')} variant="primary" size="lg">Crea un account</ButtonLink>
          <ButtonLink to={conRitorno('/login', '/genera/menu')} variant="outline" size="lg">Accedi</ButtonLink>
        </div>
        <p className="mt-4 text-label text-ink-subtle"><Lock size={12} className="mr-1 inline" aria-hidden />Disponibile dal piano Starter in su. <a href="/prezzi" className="font-semibold text-indigo-500 hover:underline">Vedi i piani</a></p>
      </Card>
    );
  }

  return (
    <>
      <Card padding="none" radius="card" className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 md:px-6">
          <Stepper steps={PASSI} current={passo} onStepClick={modifica ? undefined : setPasso} />
          {passo === 0 && (
            <Button variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<LayoutTemplate size={14} />} onClick={() => setModelli(true)}>
              Menu pronti
            </Button>
          )}
        </div>

        {passo === 0 && !pianoConMenu && !modifica && sessionStatus === 'authenticated' && (
          <div className="border-b border-line px-5 py-3 md:px-6">
            <Alert tone="info">
              Il menu digitale è incluso nei piani a pagamento: puoi prepararlo qui e vederlo in anteprima, per generare il QR{' '}
              <a href="/prezzi" className="font-semibold underline">passa a un piano</a>.
            </Alert>
          </div>
        )}

        {passo === 0 && (
          <div className="grid gap-6 p-5 md:p-7 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
            {/* ------------------------------ editor a schede ------------------------------ */}
            <div className="min-w-0">
              <div role="tablist" aria-label="Sezioni del menu" className="inline-flex flex-wrap rounded-pill border border-line bg-canvas-soft p-1">
                {([
                  { id: 'menu', label: 'Piatti', n: sezioni.reduce((a, x) => a + x.items.length, 0) },
                  { id: 'aspetto', label: 'Aspetto', n: 0 },
                  { id: 'info', label: 'Contatti e lingue', n: 0 },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={scheda === t.id}
                    onClick={() => setScheda(t.id)}
                    className={cn(
                      'flex min-h-10 items-center gap-2 rounded-pill px-4 text-body font-semibold transition-colors sm:px-5',
                      scheda === t.id ? 'bg-ink text-white' : 'text-ink hover:bg-surface',
                    )}
                  >
                    {t.label}
                    {t.n > 0 && (
                      <span className={cn('min-w-5 rounded-pill px-1.5 text-center text-label font-bold', scheda === t.id ? 'bg-yellow-500 text-ink' : 'bg-surface text-ink')}>{t.n}</span>
                    )}
                  </button>
                ))}
              </div>

              {scheda === 'menu' && (
                <div className="mt-6 space-y-8">
                  <Riquadro titolo="Il tuo locale">
                    <Campo etichetta="Nome del locale" valore={testo('venue')} onChange={(v) => set('venue', v)} placeholder="Es. Pizzeria Vesuvio" />
                    <Campo etichetta="Sottotitolo (facoltativo)" valore={testo('description')} onChange={(v) => set('description', v)} placeholder="Es. Forno a legna dal 1985" />
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <Immagine
                        etichetta="Logo"
                        url={testo('logo')}
                        caricando={caricando === 'logo'}
                        onFile={(f) => void carica(f, 'logo', (u) => set('logo', u))}
                        onRimuovi={() => set('logo', '')}
                      />
                      <Immagine
                        etichetta="Banner in alto"
                        url={testo('banner')}
                        largo
                        caricando={caricando === 'banner'}
                        onFile={(f) => void carica(f, 'banner', (u) => set('banner', u))}
                        onRimuovi={() => set('banner', '')}
                      />
                    </div>
                    {erroreFoto && <p className="mt-2 text-label text-red-500">{erroreFoto}</p>}
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <label className="block text-label font-semibold text-ink">
                        Valuta
                        <select value={testo('currency') || 'EUR'} onChange={(e) => set('currency', e.target.value)}
                          className="mt-1 h-10 w-full rounded-input border border-line-strong bg-white px-2.5 text-label font-normal outline-none focus:border-indigo-500">
                          {MENU_CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
                        </select>
                      </label>
                      <div>
                        <p className="text-label font-semibold text-ink">Prezzi mostrati come</p>
                        <Segmento
                          valore={testo('currencyStyle') || 'symbol'}
                          opzioni={[{ id: 'symbol', label: '€ 9,50' }, { id: 'code', label: 'EUR 9,50' }]}
                          onChange={(v) => set('currencyStyle', v)}
                        />
                      </div>
                    </div>
                  </Riquadro>
                  <Riquadro titolo="Sezioni e piatti">
                    {strumenti?.ai && (
                      <div className="mb-3 rounded-input border border-dashed border-indigo-500/40 bg-indigo-100/30 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-label font-semibold text-ink">
                            <ScanLine size={15} className="text-indigo-500" aria-hidden />
                            Hai già il menu su carta?
                          </div>
                          <label className={cn('flex h-8 cursor-pointer items-center gap-1.5 rounded-pill bg-indigo-500 px-3 text-label font-bold text-white transition-colors hover:bg-indigo-600', scansione === 'loading' && 'pointer-events-none opacity-60')}>
                            <Sparkles size={13} aria-hidden />
                            {scansione === 'loading' ? 'Leggo il menu…' : 'Importa da foto o PDF'}
                            <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only"
                              onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importaDaFile(f); }} />
                          </label>
                        </div>
                        <p className="mt-1.5 text-label text-ink-muted">Fotografa il menu o carica il PDF: sezioni, piatti, prezzi e descrizioni vengono compilati da soli. Poi li correggi qui.</p>
                        {erroreScan && <p className="mt-1.5 text-label text-red-500">{erroreScan}</p>}
                      </div>
                    )}
                    {sezioni.length === 0 ? (
                      <p className="text-label text-ink-muted">
                        Aggiungi la prima sezione (es. Antipasti, Pizze, Bibite) e poi i piatti con i prezzi. Oppure parti da un menu pronto.
                      </p>
                    ) : (
                      <ul className="space-y-2.5">
                        {sezioni.map((s, i) => {
                          const aperta = sezioneAperta === s.id;
                          return (
                            <li key={s.id} className="rounded-input border border-line bg-white">
                              <div className="flex items-center gap-2 p-2.5">
                                <button type="button" onClick={() => setSezioneAperta(aperta ? null : s.id!)} aria-expanded={aperta}
                                  className="flex min-w-0 flex-1 items-center gap-2 text-left">
                                  <ChevronDown size={15} className={cn('shrink-0 text-ink-muted transition-transform', aperta && 'rotate-180')} />
                                  <span className="truncate text-body font-semibold text-ink">{s.name || 'Sezione senza nome'}</span>
                                  <span className="shrink-0 text-label text-ink-subtle">{s.items.length} {s.items.length === 1 ? 'piatto' : 'piatti'}</span>
                                </button>
                                <Frecce
                                  su={i > 0} giu={i < sezioni.length - 1}
                                  onSu={() => setSezioni(sposta(sezioni, i, -1))} onGiu={() => setSezioni(sposta(sezioni, i, 1))}
                                  onRimuovi={() => setSezioni(sezioni.filter((x) => x.id !== s.id))}
                                />
                              </div>

                              {aperta && (
                                <div className="space-y-3 border-t border-line p-3">
                                  <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                                    <div className="space-y-2">
                                      <input type="text" value={s.name} onChange={(e) => aggiornaSezione(s.id!, { name: e.target.value })}
                                        placeholder="Nome sezione (es. Antipasti)" aria-label="Nome sezione"
                                        className="h-9 w-full rounded-input border border-line-strong px-2.5 text-label font-semibold outline-none focus:border-indigo-500" />
                                      <input type="text" value={s.note ?? ''} onChange={(e) => aggiornaSezione(s.id!, { note: e.target.value })}
                                        placeholder="Nota (es. tutti i piatti con patatine)" aria-label="Nota della sezione"
                                        className="h-9 w-full rounded-input border border-line-strong px-2.5 text-label outline-none focus:border-indigo-500" />
                                    </div>
                                    {layoutConFoto && (
                                      <FotoMini url={s.photo ?? ''} caricando={caricando === `sec-${s.id}`} etichetta="Foto sezione"
                                        onFile={(f) => void carica(f, `sec-${s.id}`, (u) => aggiornaSezione(s.id!, { photo: u }))}
                                        onRimuovi={() => aggiornaSezione(s.id!, { photo: '' })}
                                        onStock={strumenti?.stock ? () => setStock({ ricerca: s.name, applica: (u) => aggiornaSezione(s.id!, { photo: u }) }) : undefined} />
                                    )}
                                  </div>

                                  <ul className="space-y-2">
                                    {s.items.map((it, j) => (
                                      <li key={it.id} className="rounded-input border border-line bg-canvas/50 p-2.5">
                                        <div className="flex items-start gap-2">
                                          {layoutConFoto && dati.showItemPhotos && (
                                            <FotoMini url={it.photo ?? ''} caricando={caricando === `it-${it.id}`} etichetta="Foto piatto" piccola
                                              onFile={(f) => void carica(f, `it-${it.id}`, (u) => aggiornaPiatto(s.id!, it.id!, { photo: u }))}
                                              onRimuovi={() => aggiornaPiatto(s.id!, it.id!, { photo: '' })}
                                              onStock={strumenti?.stock ? () => setStock({ ricerca: it.name, applica: (u) => aggiornaPiatto(s.id!, it.id!, { photo: u }) }) : undefined} />
                                          )}
                                          <div className="min-w-0 flex-1 space-y-1.5">
                                            <div className="flex gap-1.5">
                                              <input type="text" value={it.name} onChange={(e) => aggiornaPiatto(s.id!, it.id!, { name: e.target.value })}
                                                placeholder="Nome del piatto" aria-label="Nome del piatto"
                                                className="h-9 min-w-0 flex-1 rounded-input border border-line-strong px-2.5 text-label font-semibold outline-none focus:border-indigo-500" />
                                              <input type="text" inputMode="decimal" value={it.price ?? ''} onChange={(e) => aggiornaPiatto(s.id!, it.id!, { price: e.target.value })}
                                                placeholder="9,50" aria-label="Prezzo"
                                                className="h-9 w-20 rounded-input border border-line-strong px-2.5 text-right text-label font-semibold outline-none focus:border-indigo-500" />
                                            </div>
                                            <input type="text" value={it.description ?? ''} onChange={(e) => aggiornaPiatto(s.id!, it.id!, { description: e.target.value })}
                                              placeholder="Descrizione breve (facoltativa)" aria-label="Descrizione"
                                              className="h-9 w-full rounded-input border border-line-strong px-2.5 text-label outline-none focus:border-indigo-500" />
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                              <label className="flex cursor-pointer items-center gap-1.5 text-label font-semibold text-ink">
                                                <input type="checkbox" className="size-3.5 accent-red-500" checked={Boolean(it.soldOut)}
                                                  onChange={(e) => aggiornaPiatto(s.id!, it.id!, { soldOut: e.target.checked })} />
                                                Esaurito
                                              </label>
                                              <div className="flex flex-wrap gap-1">
                                                {MENU_TAGS.map((t) => {
                                                  const on = (it.tags ?? []).includes(t);
                                                  return (
                                                    <button key={t} type="button" aria-pressed={on}
                                                      onClick={() => aggiornaPiatto(s.id!, it.id!, { tags: on ? (it.tags ?? []).filter((x) => x !== t) : [...(it.tags ?? []), t].slice(-4) })}
                                                      className={cn('rounded-pill border px-2 py-0.5 text-caption font-semibold transition-colors',
                                                        on ? 'border-indigo-500 bg-indigo-100/60 text-indigo-500' : 'border-line bg-white text-ink-muted hover:text-ink')}>
                                                      {MENU_TAG_LABEL[t]}
                                                    </button>
                                                  );
                                                })}
                                              </div>
                                            </div>
                                          </div>
                                          <Frecce su={j > 0} giu={j < s.items.length - 1} verticale
                                            onSu={() => aggiornaSezione(s.id!, { items: sposta(s.items, j, -1) })}
                                            onGiu={() => aggiornaSezione(s.id!, { items: sposta(s.items, j, 1) })}
                                            onRimuovi={() => aggiornaSezione(s.id!, { items: s.items.filter((x) => x.id !== it.id) })} />
                                        </div>
                                      </li>
                                    ))}
                                  </ul>
                                  <button type="button" onClick={() => aggiungiPiatto(s.id!)}
                                    className="flex items-center gap-1.5 text-label font-bold text-indigo-500 hover:underline">
                                    <Plus size={14} /> Aggiungi piatto
                                  </button>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    <Button variant="outline" size="sm" rounded="input" uppercase={false} className="mt-3" iconLeft={<Plus size={14} />} onClick={aggiungiSezione}>
                      Aggiungi sezione
                    </Button>
                  </Riquadro>
                </div>
              )}

              {scheda === 'aspetto' && (
                <div className="mt-6 space-y-8">
                  <Riquadro titolo="Disposizione">
                    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {MENU_LAYOUTS.map((l) => (
                        <li key={l}>
                          <button type="button" onClick={() => set('layout', l)} aria-pressed={dati.layout === l}
                            className={cn('flex h-full w-full flex-col items-start gap-1 rounded-[16px] border bg-surface p-3 text-left transition-all',
                              dati.layout === l ? 'border-ink ring-2 ring-yellow-500 ring-offset-1' : 'border-line hover:border-ink')}>
                            <MiniLayout id={l} />
                            <span className="text-label font-bold text-ink">{LAYOUT_LABEL[l].nome}</span>
                            <span className="text-caption text-ink-muted">{LAYOUT_LABEL[l].nota}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {layoutConFoto && (
                      <div className="mt-3 space-y-2">
                        <Toggle tone="indigo" checked={dati.showItemPhotos ?? true} onChange={(v) => set('showItemPhotos', v)} label="Foto dei piatti" />
                        <Toggle tone="indigo" checked={dati.showSectionPhotos ?? true} onChange={(v) => set('showSectionPhotos', v)} label="Foto delle sezioni" />
                      </div>
                    )}
                  </Riquadro>
                  <Riquadro titolo="Colori e caratteri">
                    <p className="text-label font-semibold text-ink">Sfondo</p>
                    <Segmento valore={dati.bgType ?? 'color'} opzioni={[{ id: 'color', label: 'Colore' }, { id: 'image', label: 'Immagine' }]} onChange={(v) => set('bgType', v)} />
                    {dati.bgType === 'image' ? (
                      <div className="mt-2">
                        <Immagine etichetta="Immagine di sfondo" url={testo('bgImage')} largo caricando={caricando === 'bg'}
                          onFile={(f) => void carica(f, 'bg', (u) => set('bgImage', u))} onRimuovi={() => set('bgImage', '')} />
                      </div>
                    ) : (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {SFONDI.map((c) => (
                          <button key={c} type="button" title={c} aria-label={`Sfondo ${c}`} onClick={() => set('bgColor', c)}
                            className={cn('size-7 rounded-pill border-2 transition-transform hover:scale-110', dati.bgColor?.toUpperCase() === c ? 'border-indigo-500' : 'border-line-strong')}
                            style={{ background: c }} />
                        ))}
                        <Colore valore={dati.bgColor || '#FFFFFF'} onChange={(v) => set('bgColor', v)} compatto />
                      </div>
                    )}

                    <div className="mt-4 max-w-sm">
                      <ColoreEtichetta etichetta="Colore principale (titoli e prezzi)" valore={dati.accentColor || '#D62828'} onChange={(v) => set('accentColor', v)} />
                    </div>
                    <p className="mt-4 text-label font-semibold text-ink">Carattere</p>
                    <Segmento valore={dati.font ?? 'morbido'} opzioni={MENU_FONTS.map((f) => ({ id: f, label: FONT_LABEL[f] }))} onChange={(v) => set('font', v)} />
                    <details className="group mt-6 rounded-[18px] border border-line">
                      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-body font-semibold text-ink [&::-webkit-details-marker]:hidden">
                        Altre opzioni
                        <ChevronDown size={18} className="text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
                      </summary>
                      <div className="border-t border-line p-4">
                    <div className="grid gap-2 sm:grid-cols-2">
                                            <ColoreEtichetta etichetta="Tab attivo" valore={dati.pillColor || dati.accentColor || '#D62828'} onChange={(v) => set('pillColor', v)} />
                      <ColoreEtichetta etichetta="Nome del locale" valore={dati.nameColor || '#1C1917'} onChange={(v) => set('nameColor', v)} />
                      <ColoreEtichetta etichetta="Testo dei piatti" valore={dati.textColor || '#1C1917'} onChange={(v) => set('textColor', v)} />
                    </div>
                    <button type="button" onClick={() => { set('nameColor', ''); set('textColor', ''); set('pillColor', ''); }}
                      className="mt-1.5 text-label font-semibold text-ink-muted hover:text-ink">
                      Colori del testo automatici
                    </button>

                    <p className="mt-3 text-label font-semibold text-ink">Dimensione testo</p>
                    <Segmento valore={dati.textSize ?? 'm'} opzioni={[{ id: 's', label: 'Piccolo' }, { id: 'm', label: 'Medio' }, { id: 'l', label: 'Grande' }]} onChange={(v) => set('textSize', v)} />
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-label font-semibold text-ink">Forma del logo</p>
                        <Segmento valore={dati.logoShape ?? 'cerchio'} opzioni={MENU_SHAPES.map((s) => ({ id: s, label: SHAPE_LABEL[s] }))} onChange={(v) => set('logoShape', v)} />
                      </div>
                      <div>
                        <p className="text-label font-semibold text-ink">Forma delle foto</p>
                        <Segmento valore={dati.photoShape ?? 'arrotondato'} opzioni={MENU_SHAPES.map((s) => ({ id: s, label: SHAPE_LABEL[s] }))} onChange={(v) => set('photoShape', v)} />
                      </div>
                    </div>
                    <Toggle tone="indigo" className="mt-3" checked={dati.showLogo ?? true} onChange={(v) => set('showLogo', v)} label="Mostra il logo" />
                                        </div>
                    </details>
</Riquadro>
                </div>
              )}

              {scheda === 'info' && (
                <div className="mt-6 space-y-8">
                  <Riquadro titolo="Contatti e social">
                    <p className="mb-2 text-label text-ink-muted">Compaiono come icone in alto a destra. Solo quelli compilati.</p>
                    <Campo etichetta="Telefono" valore={testo('phone')} onChange={(v) => set('phone', v)} placeholder="+39 …" tipo="tel" />
                    <Campo etichetta="WhatsApp" valore={testo('whatsapp')} onChange={(v) => set('whatsapp', v)} placeholder="+39 …" tipo="tel" />
                    <Campo etichetta="Posizione (link Google Maps)" valore={testo('maps')} onChange={(v) => set('maps', v)} placeholder="https://maps.app.goo.gl/…" tipo="url" />
                    <Campo etichetta="Sito web" valore={testo('website')} onChange={(v) => set('website', v)} placeholder="https://…" tipo="url" />
                    <Campo etichetta="Instagram" valore={testo('instagram')} onChange={(v) => set('instagram', v)} placeholder="@nomelocale" />
                    <Campo etichetta="Facebook" valore={testo('facebook')} onChange={(v) => set('facebook', v)} placeholder="nomepagina o link" />
                    <Campo etichetta="TikTok" valore={testo('tiktok')} onChange={(v) => set('tiktok', v)} placeholder="@nomelocale" />
                  </Riquadro>
                  <Riquadro titolo="Lingue">
                    <label className="block text-label font-semibold text-ink">
                      Lingua del menu
                      <select value={linguaMenu} onChange={(e) => set('language', e.target.value)}
                        className="mt-1 h-10 w-full rounded-input border border-line-strong bg-white px-2.5 text-label font-normal outline-none focus:border-indigo-500">
                        {Object.entries(MENU_LANGUAGE_LABEL).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                      </select>
                    </label>
                    {Object.keys(traduzioni).length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {Object.keys(traduzioni).map((l) => (
                          <li key={l} className="flex items-center gap-1 rounded-pill border border-green-500/40 bg-green-50 px-2.5 py-1 text-label font-semibold text-green-700">
                            <Check size={12} aria-hidden />
                            {MENU_LANGUAGE_LABEL[l] ?? l}
                            <button type="button" aria-label={`Rimuovi ${MENU_LANGUAGE_LABEL[l] ?? l}`} onClick={() => rimuoviLingua(l)} className="ml-0.5 rounded p-0.5 text-green-700/70 hover:text-red-500"><X size={11} /></button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {strumenti?.ai ? (
                      <div className="mt-3">
                        <p className="text-label font-semibold text-ink">Traduci con l’AI in</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {Object.entries(MENU_LANGUAGE_LABEL).filter(([c]) => c !== linguaMenu).map(([c, n]) => {
                            const on = lingueScelte.includes(c);
                            return (
                              <button key={c} type="button" aria-pressed={on}
                                onClick={() => setLingueScelte(on ? lingueScelte.filter((x) => x !== c) : [...lingueScelte, c].slice(-6))}
                                className={cn('rounded-pill border px-2.5 py-1 text-label font-semibold transition-colors',
                                  on ? 'border-indigo-500 bg-indigo-100/60 text-indigo-500' : 'border-line bg-white text-ink-muted hover:text-ink')}>
                                {n}{c in traduzioni ? ' ↻' : ''}
                              </button>
                            );
                          })}
                        </div>
                        <Button variant="primary" size="sm" rounded="input" uppercase={false} className="mt-2.5" iconLeft={<Languages size={14} />}
                          loading={traduzione === 'loading'} disabled={lingueScelte.length === 0 || sezioni.length === 0} onClick={() => void traduci(lingueScelte)}>
                          {traduzione === 'loading' ? 'Traduco…' : `Traduci${lingueScelte.length > 0 ? ` (${lingueScelte.length})` : ''}`}
                        </Button>
                        <p className="mt-1.5 text-label text-ink-muted">Chi scansiona vede un selettore in alto e il menu si apre già nella lingua del suo telefono. Dopo aver cambiato i piatti, ritraduci (↻).</p>
                        {erroreTraduzione && <p className="mt-1.5 text-label text-red-500">{erroreTraduzione}</p>}
                      </div>
                    ) : (
                      <p className="mt-2 text-label text-ink-muted">La traduzione automatica non è attiva su questo server.</p>
                    )}
                  </Riquadro>
                </div>
              )}
            </div>

            {/* ------------------------------ anteprima del telefono ------------------------------ */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <MenuPreview dati={dati} />
              <p className="mt-3 text-center text-label text-ink-subtle">Il menu che si apre inquadrando il codice. Tocca i tab e le copertine.</p>
            </div>

          </div>
        )}

        {passo > 0 && (
          <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] lg:divide-x lg:divide-y-0">
            <div className="p-5 md:p-6">
              {passo === 1 && (
                <>
                  <h2 className="text-[17px] font-bold text-ink">Personalizza il tuo QR Code</h2>
                  <div className="mt-6">
                    <QrCustomizer design={builder.design} onChange={builder.updateDesign} layout="tabs" title={null} />
                  </div>
                  <Navigazione indietro={() => setPasso(0)} avanti={() => setPasso(2)} etichetta="Vai al download" />
                </>
              )}
              {passo === 2 && (
                <>
                  <h2 className="text-[17px] font-bold text-ink">Scarica il tuo QR Code</h2>
                  {builder.result?.shortUrl && (
                    <p className="mt-4 rounded-input bg-canvas px-3.5 py-2.5 text-label text-ink-muted">
                      Link del menu: <span className="font-semibold text-ink">{builder.result.shortUrl}</span>
                    </p>
                  )}
                  <fieldset className="mt-5 flex flex-wrap items-center gap-4">
                    <legend className="sr-only">Formato</legend>
                    {FORMATI.map((f) => (
                      <label key={f} className="flex cursor-pointer items-center gap-1.5 text-label font-semibold text-ink uppercase">
                        <input type="radio" name={`${uid}-fmt`} checked={formato === f} onChange={() => setFormato(f)} className="size-4 accent-indigo-500" />
                        {f}
                      </label>
                    ))}
                  </fieldset>
                  <Button variant="dark" size="md" rounded="input" className="mt-5" loading={builder.downloading === formato} iconLeft={<Download size={15} />}
                    onClick={() => (isGuest ? setScaricaUpsellOpen(true) : void builder.download(formato, 1024, true))}>
                    Scarica QR Code
                  </Button>
                  <p role="status" className="mt-2 min-h-4 text-label text-green-500">{builder.lastDownload && `File pronto: ${builder.lastDownload}`}</p>
                  <p className="mt-4 text-label text-ink-muted">
                    Il menu lo cambi quando vuoi dalla dashboard: il QR stampato resta valido.
                  </p>
                  <Navigazione indietro={() => setPasso(1)} />
                </>
              )}
            </div>
            <div className="border-t border-line p-5 lg:border-t-0 md:p-6">
              <div className="lg:sticky lg:top-24">
                <h2 className="text-center text-body-lg font-bold tracking-[0.02em] text-ink uppercase">Anteprima</h2>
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
            {erroreSalva && <Alert tone="error" className="mb-4">{erroreSalva}</Alert>}
            <div className="flex flex-wrap items-center gap-3">
              {modifica ? (
                <>
                  <Button variant="primary" size="md" loading={salvataggio === 'loading'} onClick={() => void salvaModifiche()} iconRight={<Check size={15} strokeWidth={2.5} />}>
                    Salva le modifiche
                  </Button>
                  {salvataggio === 'ok' && (
                    <span className="flex items-center gap-1.5 text-label font-semibold text-green-500"><Check size={15} strokeWidth={3} /> Menu aggiornato: chi scansiona vede già la nuova versione</span>
                  )}
                </>
              ) : (
                <>
                  <Button variant="primary" size="md" loading={builder.status === 'loading'} onClick={() => void generaEAvanza()} iconRight={<ArrowRight size={15} strokeWidth={2.5} />}>
                    Genera il QR del menu
                  </Button>
                  {builder.status === 'success' ? (
                    <span className="flex items-center gap-1.5 text-label font-semibold text-green-500"><Check size={15} strokeWidth={3} /> QR Code generato</span>
                  ) : (
                    <p className="flex items-start gap-1.5 text-label leading-snug text-ink-muted">
                      <Info size={14} className="mt-px shrink-0 text-indigo-500" aria-hidden />
                      Il menu è un QR dinamico: cambi prezzi e piatti quando vuoi, senza ristampare il codice.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </Card>

      <Modal open={modelli} onClose={() => setModelli(false)} title="Menu pronti" description="Applica un modello e poi cambia quello che vuoi. Sostituisce sezioni e aspetto attuali." size="lg">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MENU_TEMPLATES.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => applicaModello(t.id)}
                className="flex w-full items-start gap-3 rounded-input border border-line bg-white p-3 text-left transition-all hover:border-ink-subtle hover:shadow-card">
                <span className="mt-0.5 size-8 shrink-0 rounded-input" style={{ background: t.colore }} aria-hidden />
                <span className="min-w-0">
                  <span className="block text-body font-bold text-ink">{t.nome}</span>
                  <span className="block text-label text-ink-muted">{t.descrizione}</span>
                  <span className="mt-1 block text-label text-ink-subtle">{t.dati.sections.length} sezioni · {t.dati.sections.reduce((a, s) => a + s.items.length, 0)} piatti</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Modal>

      <StockFotoModal open={Boolean(stock)} ricercaIniziale={stock?.ricerca ?? ''} onClose={() => setStock(null)} onScegli={(u) => stock?.applica(u)} />

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />
      <SalvaDashboardUpsell motivo="scarica" open={scaricaUpsellOpen} onClose={() => setScaricaUpsellOpen(false)} />
    </>
  );
}

/* ------------------------------------------------------------- pezzi -- */

/** Una sezione dell'editor: titolo e contenuto, senza riquadri annidati. */
function Riquadro({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-body-lg font-bold text-ink">{titolo}</h2>
      {children}
    </section>
  );
}

function Campo({ etichetta, valore, onChange, placeholder, tipo = 'text' }: { etichetta: string; valore: string; onChange: (v: string) => void; placeholder?: string; tipo?: string }) {
  return (
    <Input containerClassName="mt-4 first:mt-0" label={etichetta} type={tipo} value={valore} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
  );
}

function Segmento({ valore, opzioni, onChange }: { valore: string; opzioni: { id: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {opzioni.map((o) => (
        <button key={o.id} type="button" aria-pressed={valore === o.id} onClick={() => onChange(o.id)}
          className={cn('rounded-pill border px-2.5 py-1 text-label font-semibold transition-colors',
            valore === o.id ? 'border-navy-900 bg-navy-900 text-white' : 'border-line bg-white text-ink-muted hover:text-ink')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Frecce({ su, giu, verticale, onSu, onGiu, onRimuovi }: { su: boolean; giu: boolean; verticale?: boolean; onSu: () => void; onGiu: () => void; onRimuovi: () => void }) {
  return (
    <div className={cn('flex shrink-0 items-center gap-0.5', verticale && 'flex-col')}>
      <button type="button" aria-label="Sposta su" disabled={!su} onClick={onSu} className="rounded p-1 text-ink-muted hover:text-ink disabled:opacity-30"><ChevronUp size={14} /></button>
      <button type="button" aria-label="Sposta giù" disabled={!giu} onClick={onGiu} className="rounded p-1 text-ink-muted hover:text-ink disabled:opacity-30"><ChevronDown size={14} /></button>
      <button type="button" aria-label="Rimuovi" onClick={onRimuovi} className="rounded p-1 text-ink-muted hover:text-red-500"><X size={14} /></button>
    </div>
  );
}

function Immagine({ etichetta, url, largo, caricando, onFile, onRimuovi }: { etichetta: string; url: string; largo?: boolean; caricando: boolean; onFile: (f: File) => void; onRimuovi: () => void }) {
  return (
    <div>
      <p className="text-label font-semibold text-ink">{etichetta}</p>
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
          {caricando ? 'Carico…' : url ? 'Cambia' : 'Carica'}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
        </label>
        {url && (
          <button type="button" onClick={onRimuovi} aria-label={`Rimuovi ${etichetta}`} className="rounded p-1 text-ink-muted hover:text-red-500"><Trash2 size={14} /></button>
        )}
      </div>
    </div>
  );
}

function FotoMini({ url, caricando, etichetta, piccola, onFile, onRimuovi, onStock }: { url: string; caricando: boolean; etichetta: string; piccola?: boolean; onFile: (f: File) => void; onRimuovi: () => void; onStock?: () => void }) {
  const dim = piccola ? 'size-[68px]' : 'size-[86px]';
  return (
    <div className="relative shrink-0">
      {onStock && !url && (
        <button type="button" onClick={onStock} title="Scegli una foto stock" aria-label="Scegli una foto stock"
          className="absolute -top-1.5 -right-1.5 z-[1] flex size-5 items-center justify-center rounded-pill bg-indigo-500 text-white shadow-card hover:bg-indigo-600"><Images size={11} /></button>
      )}
      <label title={etichetta} className={cn('flex cursor-pointer items-center justify-center overflow-hidden rounded-input border border-dashed border-line-strong bg-white text-ink-subtle', dim, caricando && 'pointer-events-none opacity-60')}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- immagine caricata
          <img src={url} alt="" aria-hidden className="size-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-0.5 text-caption font-semibold"><Upload size={14} aria-hidden />Foto</span>
        )}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
      </label>
      {url && (
        <button type="button" onClick={onRimuovi} aria-label="Rimuovi foto"
          className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-pill bg-navy-900 text-white shadow-card"><X size={11} /></button>
      )}
    </div>
  );
}

function Colore({ valore, onChange, compatto }: { valore: string; onChange: (v: string) => void; compatto?: boolean }) {
  if (compatto) {
    return (
      <label className="flex size-7 cursor-pointer items-center justify-center rounded-pill border-2 border-dashed border-line-strong text-body font-bold text-ink-muted" title="Colore personalizzato">
        +<input type="color" value={valore} onChange={(e) => onChange(e.target.value)} className="sr-only" />
      </label>
    );
  }
  return (
    <div className="flex items-center gap-2.5 rounded-input border border-line-strong bg-white px-3 py-2">
      <label className="size-6 shrink-0 cursor-pointer rounded-[4px] border border-line-strong" style={{ background: valore }}>
        <input type="color" value={valore} onChange={(e) => onChange(e.target.value)} className="sr-only" />
      </label>
      <input type="text" value={valore} onChange={(e) => onChange(e.target.value)} spellCheck={false} aria-label="Colore in esadecimale"
        className="w-full min-w-0 border-0 bg-transparent text-label font-medium text-ink outline-none" />
    </div>
  );
}

function ColoreEtichetta({ etichetta, valore, onChange }: { etichetta: string; valore: string; onChange: (v: string) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-input border border-line bg-white px-2.5 py-2">
      <span className="size-6 shrink-0 rounded-[4px] border border-line-strong" style={{ background: valore }} />
      <span className="text-label font-semibold text-ink">{etichetta}</span>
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
  return (
    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-5">
      <Button variant="outline" size="md" rounded="input" uppercase={false} onClick={indietro} iconLeft={<ArrowLeft size={15} strokeWidth={2.5} />}>Indietro</Button>
      {avanti && (
        <Button variant="primary" size="md" onClick={avanti} iconRight={<ArrowRight size={15} strokeWidth={2.5} />}>{etichetta}</Button>
      )}
    </div>
  );
}

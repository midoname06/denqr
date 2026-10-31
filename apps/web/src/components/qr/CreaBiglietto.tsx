'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Check, Download, ImageUp, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import Link from '@/components/i18n/Link';
import { useSession } from '@/hooks/useSession';
import { useT } from '@/i18n/Traduzioni';
import { conRitorno } from '@/lib/ritorno';
import {
  COLORI_BIGLIETTO,
  DATI_ESEMPIO,
  DATI_VUOTI,
  MODELLI_BIGLIETTO,
  pngBiglietto,
  svgBiglietto,
  testiAccorciati,
  vcardBiglietto,
  type DatiBiglietto,
  type Lato,
  type ModelloBiglietto,
} from '@/lib/biglietto';
import { cn } from '@/utils/cn';

/**
 * Creatore di biglietti da visita con QR Code vCard (`/biglietto-da-visita-digitale`).
 *
 * Tutto avviene nel browser: il disegno è un SVG (`lib/biglietto.ts`), il PNG
 * da stampare si ottiene rasterizzandolo. Come per i QR del generatore, si
 * crea e si vede tutto senza account, ma il file si scarica da registrati: la
 * bozza resta nel browser e si ritrova dopo la registrazione.
 */

const BOZZA = 'denqr:biglietto';

const CAMPI: { k: keyof DatiBiglietto; label: string; placeholder: string; type?: string; required?: boolean; half?: boolean }[] = [
  { k: 'nome', label: 'Nome', placeholder: 'Giulia', required: true, half: true },
  { k: 'cognome', label: 'Cognome', placeholder: 'Bianchi', required: true, half: true },
  { k: 'ruolo', label: 'Ruolo o professione', placeholder: 'Architetta', half: true },
  { k: 'azienda', label: 'Azienda', placeholder: 'Studio Bianchi', half: true },
  { k: 'telefono', label: 'Telefono', placeholder: '+39 333 123 4567', type: 'tel', half: true },
  { k: 'email', label: 'Email', placeholder: 'nome@esempio.it', type: 'email', half: true },
  { k: 'sito', label: 'Sito web', placeholder: 'www.esempio.it', type: 'url', half: true },
  { k: 'indirizzo', label: 'Indirizzo', placeholder: 'Via Roma 10, Milano', half: true },
];

const emailValida = (s: string) => !s.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/** Il logo si rimpicciolisce a 600 px: basta per la stampa a quella misura e la bozza resta leggera. */
async function caricaLogo(file: File): Promise<{ src: string; rapporto: number }> {
  const dataUrl = await new Promise<string>((ok, ko) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => ko(new Error('lettura'));
    r.readAsDataURL(file);
  });
  const img = new Image();
  await new Promise<void>((ok, ko) => {
    img.onload = () => ok();
    img.onerror = () => ko(new Error('immagine'));
    img.src = dataUrl;
  });
  // Un SVG senza misure dichiarate può risultare 0 × 0: lo si tratta come quadrato.
  const rapporto = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
  if (file.type === 'image/svg+xml') return { src: dataUrl, rapporto };
  const scala = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scala));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scala));
  canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { src: canvas.toDataURL('image/png'), rapporto };
}

function salva(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'biglietto';

export function CreaBiglietto() {
  const tr = useT();
  const pathname = usePathname();
  const { status } = useSession({ redirect: false });
  const [dati, setDati] = useState<DatiBiglietto>(DATI_VUOTI);
  const [modello, setModello] = useState<ModelloBiglietto>('classico');
  const [colore, setColore] = useState(COLORI_BIGLIETTO[0]!);
  const [logo, setLogo] = useState<string | null>(null);
  const [logoRapporto, setLogoRapporto] = useState(1);
  const [abbondanza, setAbbondanza] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [invito, setInvito] = useState(false);
  const [scaricando, setScaricando] = useState<Lato | null>(null);
  const [letta, setLetta] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  /* Bozza: si ritrova dopo la registrazione o tornando sulla pagina. */
  useEffect(() => {
    try {
      const b = JSON.parse(localStorage.getItem(BOZZA) ?? 'null');
      if (b && typeof b === 'object') {
        if (b.dati) setDati({ ...DATI_VUOTI, ...b.dati });
        if (MODELLI_BIGLIETTO.some((m) => m.id === b.modello)) setModello(b.modello);
        if (typeof b.colore === 'string' && /^#[0-9a-f]{6}$/i.test(b.colore)) setColore(b.colore);
        if (typeof b.logo === 'string' && b.logo.startsWith('data:image/')) setLogo(b.logo);
        if (typeof b.logoRapporto === 'number' && b.logoRapporto > 0) setLogoRapporto(b.logoRapporto);
        if (typeof b.abbondanza === 'boolean') setAbbondanza(b.abbondanza);
      }
    } catch {
      /* bozza illeggibile o storage bloccato: si parte da zero */
    }
    setLetta(true);
  }, []);

  useEffect(() => {
    if (!letta) return;
    const bozza = { dati, modello, colore, logo, logoRapporto, abbondanza };
    try {
      localStorage.setItem(BOZZA, JSON.stringify(bozza));
    } catch {
      try {
        localStorage.setItem(BOZZA, JSON.stringify({ ...bozza, logo: null }));
      } catch {
        /* storage pieno o bloccato */
      }
    }
  }, [letta, dati, modello, colore, logo, logoRapporto, abbondanza]);

  const vuoto = Object.values(dati).every((v) => !v.trim());
  const ruoloEsempio = tr(DATI_ESEMPIO.ruolo);
  const mostrati = useMemo(() => (vuoto ? { ...DATI_ESEMPIO, ruolo: ruoloEsempio } : dati), [vuoto, dati, ruoloEsempio]);
  const opzioni = { dati: mostrati, modello, colore, logo, logoRapporto, tr };
  const fronte = useMemo(() => svgBiglietto('fronte', { ...opzioni, id: 'anteprima' }), [mostrati, modello, colore, logo, logoRapporto]); // eslint-disable-line react-hooks/exhaustive-deps
  const retro = useMemo(() => svgBiglietto('retro', { ...opzioni, id: 'anteprima' }), [mostrati, modello, colore, logo, logoRapporto]); // eslint-disable-line react-hooks/exhaustive-deps
  const miniature = useMemo(
    () => Object.fromEntries(MODELLI_BIGLIETTO.map((m) => [m.id, svgBiglietto('fronte', { dati: mostrati, modello: m.id, colore, logo, logoRapporto, tr, id: `mini-${m.id}` })])),
    [mostrati, colore, logo, logoRapporto],
  );

  const imposta = (k: keyof DatiBiglietto, v: string) => {
    setErrore(null);
    setDati((d) => ({ ...d, [k]: v }));
  };

  async function scegliLogo(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) {
      setErrore('Il logo deve essere un’immagine PNG, JPG, WebP o SVG.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrore('Il logo è troppo pesante: massimo 5 MB.');
      return;
    }
    try {
      const l = await caricaLogo(file);
      setLogo(l.src);
      setLogoRapporto(l.rapporto);
      setErrore(null);
    } catch {
      setErrore('Non riesco a leggere questa immagine: prova con un PNG o un JPG.');
    }
  }

  async function scarica(lato: Lato) {
    if (!dati.nome.trim() || !dati.cognome.trim()) {
      setErrore('Inserisci nome e cognome: servono al QR Code per salvare il contatto.');
      return;
    }
    if (!emailValida(dati.email)) {
      setErrore('Controlla l’email: sembra scritta male.');
      return;
    }
    if (status !== 'authenticated') {
      setInvito(true);
      return;
    }
    setScaricando(lato);
    try {
      const blob = await pngBiglietto(lato, { dati, modello, colore, logo, logoRapporto, abbondanza, tr });
      salva(blob, `biglietto-${slug(`${dati.nome} ${dati.cognome}`)}-${lato}.png`);
    } catch {
      setErrore('Il file non si è generato. Riprova, oppure prova con un altro browser.');
    } finally {
      setScaricando(null);
    }
  }

  const qrPronto = Boolean(vcardBiglietto(dati));
  const accorciati = useMemo(() => !vuoto && testiAccorciati({ dati, modello, colore, logo, logoRapporto }), [vuoto, dati, modello, colore, logo, logoRapporto]);
  const ritorno = `${pathname}#crea`;

  return (
    <div id="crea" className="grid scroll-mt-24 grid-cols-1 gap-6 rounded-panel bg-surface p-4 shadow-card ring-1 ring-line sm:p-6 lg:grid-cols-[1fr_1.05fr] lg:gap-8 lg:p-8">
      <div className="min-w-0">
        <h2 className="text-body-lg font-bold text-ink">{tr("1. I tuoi dati")}</h2>
        <div className="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
          {CAMPI.map((c) => (
            <Input
              key={c.k}
              label={tr(c.label)}
              placeholder={tr(c.placeholder)}
              type={c.type ?? 'text'}
              required={c.required}
              value={dati[c.k]}
              maxLength={c.k === 'indirizzo' ? 120 : 80}
              autoComplete={c.k === 'nome' ? 'given-name' : c.k === 'cognome' ? 'family-name' : c.k === 'telefono' ? 'tel' : c.k === 'email' ? 'email' : c.k === 'azienda' ? 'organization' : c.k === 'ruolo' ? 'organization-title' : c.k === 'sito' ? 'url' : 'street-address'}
              error={c.k === 'email' && !emailValida(dati.email) ? tr("Email non valida") : undefined}
              onChange={(e) => imposta(c.k, e.target.value)}
              containerClassName={c.half ? '' : 'sm:col-span-2'}
            />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={(e) => { void scegliLogo(e.target.files?.[0]); e.target.value = ''; }} />
          <Button type="button" variant="outline" size="md" uppercase={false} iconLeft={<ImageUp size={16} />} onClick={() => fileRef.current?.click()}>
            {logo ? tr("Cambia logo") : tr("Aggiungi il tuo logo")}
          </Button>
          {logo && (
            <Button type="button" variant="ghost" size="md" uppercase={false} iconLeft={<Trash2 size={16} />} onClick={() => setLogo(null)}>
              {tr("Togli il logo")}
            </Button>
          )}
          <span className="text-label text-ink-muted">{tr("Facoltativo · PNG, JPG o SVG")}</span>
        </div>

        <h2 className="mt-8 text-body-lg font-bold text-ink">{tr("2. Modello e colore")}</h2>
        <div role="radiogroup" aria-label={tr("Modello del biglietto")} className="mt-4 grid grid-cols-2 gap-3">
          {MODELLI_BIGLIETTO.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={modello === m.id}
              onClick={() => setModello(m.id)}
              className={cn(
                'rounded-card p-2 text-left ring-1 transition',
                modello === m.id ? 'bg-canvas-soft ring-2 ring-ink' : 'ring-line hover:bg-canvas-soft',
              )}
            >
              <span className="block overflow-hidden rounded-[6px] shadow-sm ring-1 ring-line [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: miniature[m.id]! }} />
              <span className="mt-2 flex items-center gap-1.5 text-body font-semibold text-ink">
                {modello === m.id && <Check size={15} strokeWidth={3} aria-hidden />} {tr(m.nome)}
              </span>
              <span className="block text-label text-ink-muted">{tr(m.descrizione)}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2.5" role="radiogroup" aria-label={tr("Colore")}>
          {COLORI_BIGLIETTO.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={colore.toLowerCase() === c}
              aria-label={c}
              onClick={() => setColore(c)}
              className={cn('size-9 rounded-pill ring-offset-2 transition', colore.toLowerCase() === c ? 'ring-2 ring-ink' : 'ring-1 ring-line')}
              style={{ background: c }}
            />
          ))}
          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-pill px-3 text-label font-semibold text-ink ring-1 ring-line hover:bg-canvas-soft">
            <input type="color" value={colore} onChange={(e) => setColore(e.target.value)} className="size-5 cursor-pointer rounded-pill border-0 bg-transparent p-0" />
            {tr("Altro colore")}
          </label>
        </div>
      </div>

      <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <h2 className="text-body-lg font-bold text-ink">{tr("3. Anteprima e download")}</h2>
        <div className="mt-4 space-y-4 rounded-card bg-canvas-soft p-4 sm:p-6">
          {([['fronte', fronte], ['retro', retro]] as const).map(([lato, svg]) => (
            <figure key={lato}>
              <div className="overflow-hidden rounded-[8px] shadow-card ring-1 ring-black/5 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
              <figcaption className="mt-1.5 text-center text-label font-semibold text-ink-muted">{lato === 'fronte' ? tr("Fronte") : tr("Retro")} · 85 × 55 mm</figcaption>
            </figure>
          ))}
          {vuoto && <p className="text-center text-label text-ink-muted">{tr("Questo è un esempio: compila i campi e il biglietto cambia mentre scrivi.")}</p>}
          {!vuoto && !qrPronto && <p className="text-center text-label text-ink-muted">{tr("Il QR Code compare quando inserisci nome e cognome.")}</p>}
          {accorciati && <p className="text-center text-label text-ink-muted">{tr("Un testo è troppo lungo e sul biglietto è accorciato con “…”: prova un modello con più spazio o una versione più breve. Nel QR Code resta completo.")}</p>}
        </div>

        <Toggle
          className="mt-5"
          checked={abbondanza}
          onChange={setAbbondanza}
          label={tr("Con 3 mm di abbondanza per la tipografia")}
          description={tr("Lo sfondo continua oltre il taglio, così dopo la rifilatura non restano bordi bianchi.")}
        />

        {errore && (
          <Alert tone="error" className="mt-4">
            {tr(errore)}
          </Alert>
        )}

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button type="button" variant="primary" size="lg" fullWidth uppercase={false} loading={scaricando === 'fronte'} iconLeft={<Download size={17} />} onClick={() => void scarica('fronte')}>
            {tr("Scarica il fronte")}
          </Button>
          <Button type="button" variant="outline" size="lg" fullWidth uppercase={false} loading={scaricando === 'retro'} iconLeft={<Download size={17} />} onClick={() => void scarica('retro')}>
            {tr("Scarica il retro")}
          </Button>
        </div>
        <p className="mt-3 text-label leading-relaxed text-ink-muted">
          {tr("PNG a 300 dpi, pronto per le tipografie online. Prima di stampare inquadra il QR Code con il telefono: deve aprirsi la scheda del contatto.")}{' '}
          {tr("Vuoi cambiare i dati anche dopo la stampa?")}{' '}
          <Link href="/genera/vcard" className="font-semibold text-ink underline underline-offset-2">{tr("Crea una vCard dinamica")}</Link>.
        </p>
      </div>

      <Modal
        open={invito}
        onClose={() => setInvito(false)}
        title={tr("Scarica il tuo biglietto da visita")}
        description={tr("Serve un account gratuito per scaricare i file.")}
        footer={
          <>
            <ButtonLink to={conRitorno('/login', ritorno)} variant="outline">{tr("Accedi")}</ButtonLink>
            <ButtonLink to={conRitorno('/registrati', ritorno)} variant="primary">{tr("Crea un account gratis")}</ButtonLink>
          </>
        }
      >
        <Alert tone="info" title={tr("Il tuo biglietto è pronto")}>
          {tr("Registrati gratis e scarica fronte e retro in PNG a 300 dpi. I dati che hai inserito restano qui: li ritrovi quando torni su questa pagina.")}
        </Alert>
      </Modal>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { ChevronDown, GripVertical, Plus, Trash2 } from 'lucide-react';
import { erroreFormato, normalizzaLink } from '@/lib/validazione';
import type { QrFieldSchema, QrTypeDefinition } from '@/mock/qrTypes';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { CampoTelefono } from './CampoTelefono';
import { RadioCards } from '@/components/ui/RadioCard';
import { Toggle } from '@/components/ui/Toggle';
import { FileDrop } from '@/components/ui/FileDrop';
import { Button, ButtonLink } from '@/components/ui/Button';
import { MapPicker } from './MapPicker';
import { FileUploadCard } from './FileUploadCard';
import { SmartUrlField, type SmartRuleDraft, type SmartTipo } from './SmartUrlField';
import { CARD_TEMPLATES, CardHeader, DEFAULT_CARD_COLOR } from './VCardTemplates';
import type { CardTemplate } from './VCardTemplates';
import { LogoTessera } from '@/components/site/Logo';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

export interface LinkItem {
  id: string;
  label: string;
  url: string;
}

/** "2026-09-20T18:30" nel fuso del browser → ISO con lo zero UTC vero. */
function localeAIso(valore: string): string {
  if (!valore) return '';
  const d = new Date(valore);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

/** ISO UTC → "2026-09-20T18:30" nel fuso del browser, per il campo. */
function isoALocale(valore: string): string {
  if (!valore) return '';
  const d = new Date(valore);
  if (Number.isNaN(d.getTime())) return '';
  const due = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}T${due(d.getHours())}:${due(d.getMinutes())}`;
}

/**
 * QrForm — genera i campi del builder a partire dallo schema del tipo
 * (`mock/qrTypes.ts`). Un solo componente per tutti i 25+ tipi di QR.
 */
export function QrForm({
  type,
  data,
  onChange,
  leading,
  errors,
}: {
  type: QrTypeDefinition;
  data: Record<string, unknown>;
  onChange: (name: string, value: unknown) => void;
  /** Errori per campo (nome → messaggio), mostrati sul campo stesso. */
  errors?: Record<string, string>;
  /** Controllo extra inserito come prima cella della griglia (select del tipo). */
  leading?: React.ReactNode;
}) {
  const tr = useT();
  const groups = new Map<string, QrFieldSchema[]>();
  for (const field of type.fields) {
    const key = field.group ?? '';
    groups.set(key, [...(groups.get(key) ?? []), field]);
  }

  const named = [...groups.keys()].filter(Boolean);
  /** Con molte sezioni (vCard, Più Links) i mockup usano gruppi collassabili. */
  const collapsible = named.length >= 3;

  return (
    <div className="space-y-5">
      {[...groups.entries()].map(([group, fields]) => {
        if (!group) {
          return (
            <FieldRows
              key="__root"
              fields={fields}
              data={data}
              onChange={onChange}
              leading={leading}
              errors={errors}
            />
          );
        }
        if (collapsible) {
          return (
            <FieldGroup key={group} title={tr(group)} defaultOpen={group === named[0]}>
              <FieldRows fields={fields} data={data} onChange={onChange} errors={errors} />
            </FieldGroup>
          );
        }
        return (
          <div key={group}>
            <p className="mb-3 text-body font-bold text-ink">{tr(group)}</p>
            <FieldRows fields={fields} data={data} onChange={onChange} errors={errors} />
          </div>
        );
      })}
    </div>
  );
}

function FieldRows({
  fields,
  data,
  onChange,
  leading,
  errors,
}: {
  fields: QrFieldSchema[];
  data: Record<string, unknown>;
  onChange: (name: string, value: unknown) => void;
  errors?: Record<string, string>;
  leading?: React.ReactNode;
}) {
  const tr = useT();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {leading && <div className="sm:col-span-1">{tr(leading)}</div>}
      {/* `hidden` non prende una cella: serve solo a portare un valore di
          default nei dati (es. la modalità dei tipi solo dinamici), non ha
          un controllo da mostrare. */}
      {fields
        .filter((field) => field.kind !== 'hidden')
        .map((field) => (
          <div
            key={field.name}
            className={cn(field.span === 'half' ? 'sm:col-span-1' : 'sm:col-span-2')}
          >
            <QrField
              field={field}
              value={data[field.name]}
              allValues={data}
              onChange={onChange}
              error={errors?.[field.name]}
            />
          </div>
        ))}
    </div>
  );
}

/** Sezione collassabile (usata dal builder vCard e da "Personalizza design"). */
export function FieldGroup({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const tr = useT();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="overflow-hidden rounded-input border border-line">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 bg-canvas/70 px-4 py-3 text-left"
      >
        <span className="text-body font-semibold text-ink">{tr(title)}</span>
        <ChevronDown
          size={16}
          className={cn('text-ink-muted transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      {open && <div className="animate-fade-up p-4">{children}</div>}
    </div>
  );
}

function QrField({
  field,
  value,
  allValues,
  onChange,
  error,
}: {
  field: QrFieldSchema;
  value: unknown;
  /** Messaggio d'errore del campo (obbligatorio lasciato vuoto). */
  error?: string;
  /** Serve ai campi che dipendono da un altro (le miniature dei modelli
      della card si colorano con `cardColor`). */
  allValues?: Record<string, unknown>;
  onChange: (name: string, value: unknown) => void;
}) {
  const tr = useT();
  const str = typeof value === 'string' ? value : '';
  /* Il formato (link, email) si segnala quando si esce dal campo, non a ogni
     tasto: scrivendo "h" non è ancora un errore. Dopo un "Prossimo step"
     fallito l'errore arriva comunque dal builder (`error`). */
  const [toccato, setToccato] = useState(false);
  const errore = tr(error ?? (toccato ? erroreFormato(field.kind, value) : undefined));

  switch (field.kind) {
    case 'card-template': {
      /* Miniature vive: ogni riquadro è la testata reale del modello, non
         un'immagine — così quello che scegli è esattamente quello che vedi
         nell'anteprima grande accanto. */
      const scelto = (str || 'classico') as CardTemplate;
      const colore =
        (typeof allValues?.cardColor === 'string' && allValues.cardColor) || DEFAULT_CARD_COLOR;
      return (
        <div>
          <p className="mb-2 text-body font-medium text-ink">{tr(field.label)}</p>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
            {CARD_TEMPLATES.map((t) => {
              const attivo = t.id === scelto;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={attivo}
                  onClick={() => onChange(field.name, t.id)}
                  className={cn(
                    'overflow-hidden rounded-card border bg-white transition-all hover:shadow-card',
                    attivo
                      ? 'border-indigo-500 ring-2 ring-indigo-500/30'
                      : 'border-line hover:border-ink-subtle',
                  )}
                >
                  <div className="pointer-events-none h-[92px] overflow-hidden">
                    <CardHeader
                      template={t.id}
                      color={colore}
                      fullName="Mario Rossi"
                      role="Ruolo"
                      company=""
                      scala={0.62}
                    />
                  </div>
                  <span className="block border-t border-line py-1.5 text-label font-semibold text-ink-muted">
                    {tr(t.label)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    case 'color':
      return (
        <div>
          <p className="mb-2 text-body font-medium text-ink">{tr(field.label)}</p>
          <div className="flex items-center gap-2.5">
            <input
              type="color"
              aria-label={tr(field.label)}
              value={str || DEFAULT_CARD_COLOR}
              onChange={(e) => onChange(field.name, e.target.value)}
              className="size-10 shrink-0 cursor-pointer rounded-input border border-line-strong bg-white p-1"
            />
            <Input
              value={str || DEFAULT_CARD_COLOR}
              onChange={(e) => onChange(field.name, e.target.value)}
              className="flex-1"
            />
          </div>
        </div>
      );

    case 'textarea':
      return (
        <Textarea
          label={tr(field.label)}
          required={field.required}
          error={error}
          placeholder={tr(field.placeholder)}
          hint={tr(field.hint)}
          maxLength={field.maxLength}
          counter={field.maxLength ? `${str.length}/${field.maxLength}` : undefined}
          value={str}
          onChange={(e) => onChange(field.name, e.target.value)}
        />
      );

    case 'smart-url':
      /* Un solo campo del tipo "Smart URL" che in realtà scrive quattro
         valori: l'URL predefinito sul nome del campo, più tipo, fuso orario
         ed elenco di regole su chiavi gemelle — lette da
         `qrService.splitFormData` per costruire le `rules` vere mandate al
         server (vedi `SmartUrlField`). */
      return (
        <SmartUrlField
          url={str}
          tipo={typeof allValues?.smartTipo === 'string' ? (allValues.smartTipo as SmartTipo) : ''}
          timezone={typeof allValues?.smartTimezone === 'string' ? allValues.smartTimezone : ''}
          loop={typeof allValues?.smartLoop === 'string' ? allValues.smartLoop : ''}
          rules={Array.isArray(allValues?.smartRules) ? (allValues.smartRules as SmartRuleDraft[]) : []}
          onChangeUrl={(v) => onChange(field.name, v)}
          onChangeTipo={(v) => onChange('smartTipo', v)}
          onChangeTimezone={(v) => onChange('smartTimezone', v)}
          onChangeLoop={(v) => onChange('smartLoop', v)}
          onChangeRules={(rules) => onChange('smartRules', rules)}
        />
      );

    case 'datetime':
      /* Calendario e orario nativi del browser: niente da digitare a mano
         (prima era testo libero con solo un placeholder "gg/mm/aaaa hh:mm",
         nessun controllo sul formato).
         L'input `datetime-local` non porta il fuso orario nel suo valore
         ("2026-09-20T18:30" e basta): salvato così com'è, il server lo
         reinterpreta nel *proprio* fuso — che quasi mai è quello di chi ha
         scelto l'orario — e l'evento nel calendario finisce spostato di
         qualche ora. Si converte subito in ISO con lo zero UTC (il fuso
         vero è quello del browser, l'unico che lo sa) e si torna
         all'orario locale solo per mostrarlo nel campo. */
      return (
        <Input
          type="datetime-local"
          label={tr(field.label)}
          required={field.required}
          error={error}
          hint={tr(field.hint)}
          value={isoALocale(str)}
          onChange={(e) => onChange(field.name, localeAIso(e.target.value))}
        />
      );

    case 'select':
      return (
        <Select
          label={tr(field.label)}
          required={field.required}
          error={error}
          hint={tr(field.hint)}
          options={field.options ?? []}
          value={str || field.defaultValue || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
        />
      );

    case 'radio':
      return (
        <fieldset className={field.inline ? 'flex h-full items-end pb-2.5' : undefined}>
          <legend
            className={cn(
              'text-body font-medium text-ink',
              field.inline ? 'sr-only' : 'mb-2',
            )}
          >
            {tr(field.label)}
          </legend>
          <RadioCards
            name={field.name}
            variant={field.inline ? 'inline' : 'card'}
            options={field.options ?? []}
            value={str || field.defaultValue || ''}
            onChange={(v) => onChange(field.name, v)}
            columns={(field.options?.length ?? 2) > 2 ? 3 : 2}
          />
        </fieldset>
      );

    case 'toggle':
      return (
        <Toggle
          label={tr(field.label)}
          description={tr(field.hint)}
          checked={Boolean(value)}
          onChange={(v) => onChange(field.name, v)}
        />
      );

    case 'file':
      return (
        <div>
          <p className="mb-1.5 text-body font-medium text-ink">
            {tr(field.label)}
            {field.required && <span className="ml-0.5 text-red-500">*</span>}
          </p>
          <FileDrop
            accept={field.accept}
            hint={tr(field.hint)}
            value={str || null}
            onChange={(name) => onChange(field.name, name ?? '')}
            compact={!field.required}
            title={field.required ? tr("Trascina qui il tuo file") : tr("Carica un file")}
          />
        </div>
      );

    case 'promo-denqr-form':
      return (
        <div className="overflow-hidden rounded-[22px] border border-line bg-canvas">
          <div className="grid grid-cols-1 items-center gap-0 sm:grid-cols-[1.1fr_1fr]">
            <div className="p-5 sm:p-6">
              <span className="inline-flex items-center gap-2">
                <LogoTessera size={28} />
                <span className="text-[20px] leading-none font-black tracking-[-0.035em] text-green-900">
                  {tr("Den")}<span className="text-[#2f7a0d]">{tr("Qr")}</span> <span className="text-ink">{tr("Form")}</span>
                </span>
              </span>
              <p className="mt-3 text-body-lg font-semibold text-ink">{tr("Non hai ancora un modulo? Crealo con DenQr Form.")}</p>
              <p className="mt-1.5 text-body text-ink-muted">
                {tr("Campi personalizzabili, quiz con punteggio e le risposte via email. Ogni modulo ha il suo QR Code dinamico.")}
              </p>
              <ButtonLink to="/denqr-form" variant="primary" size="md" className="mt-4" uppercase={false}>
                {tr("Scopri DenQr Form")}
              </ButtonLink>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- immagine statica del banner */}
            <img src="/denqr-form/banner-google-form.webp" alt="" aria-hidden loading="lazy" className="hidden h-full min-h-[200px] w-full object-cover sm:block" />
          </div>
        </div>
      );

    case 'hidden':
      // Porta un valore nei dati (vedi `initialData` in `useQrBuilder`) senza
      // occupare spazio nel form: niente da mostrare qui.
      return null;

    case 'file-upload-card':
      /* Passo 1 dei tipi "File" e "Music": dropzone a sinistra, formati e
         limite di piano a destra — stesso layout dei generatori di
         riferimento studiati con Playwright, nei colori del sito.
         Componente a parte perché, a differenza di `case 'file'`, carica
         davvero il file (vedi `FileUploadCard`), non solo il suo nome.
         `field.accept`/`field.hint` cambiano i formati e la nota per tipo:
         è lo stesso componente, non una copia per ogni tipo di file. */
      return (
        <FileUploadCard
          label={tr(field.label)}
          value={str}
          fileName={typeof allValues?.fileName === 'string' ? allValues.fileName : ''}
          fileSize={typeof allValues?.fileSize === 'number' ? allValues.fileSize : null}
          accept={field.accept}
          noteDinamico={field.hint}
          onUploaded={(fileId, meta) => {
            onChange(field.name, fileId);
            onChange('fileName', meta.fileName);
            onChange('kind', meta.kind);
            onChange('fileSize', meta.size);
          }}
          onRemove={() => {
            onChange(field.name, '');
            onChange('fileName', '');
            onChange('kind', '');
            onChange('fileSize', null);
          }}
        />
      );

    case 'password':
      /* L'occhio per mostrarla lo mette `Input` da solo sui campi password. */
      return (
        <Input
          label={tr(field.label)}
          required={field.required}
          hint={tr(field.hint)}
          error={error}
          type="password"
          placeholder={tr(field.placeholder)}
          value={str}
          onChange={(e) => onChange(field.name, e.target.value)}
        />
      );

    case 'map': {
      /* Mappa vera (OpenStreetMap): oltre all'indirizzo scritto imposta
         anche `lat`/`lng`, che lo schema del tipo "Posizione" prevede già.
         Con le coordinate il codice diventa un `geo:` che apre il punto
         esatto, invece di una ricerca testuale che può finire altrove. */
      const num = (k: string) => {
        const v = allValues?.[k];
        return typeof v === 'number' ? v : null;
      };
      return (
        <div className="space-y-3">
          <Input
            label={tr(field.label)}
            required={field.required}
            error={error}
            hint={tr(field.hint)}
            placeholder={tr(field.placeholder)}
            value={str}
            onChange={(e) => onChange(field.name, e.target.value)}
          />
          <MapPicker
            value={{ address: str, lat: num('lat'), lng: num('lng') }}
            onChange={(p) => {
              onChange(field.name, p.address);
              onChange('lat', p.lat);
              onChange('lng', p.lng);
            }}
          />
        </div>
      );
    }

    case 'linklist':
      return (
        <LinkList
          label={tr(field.label)}
          items={(value as LinkItem[]) ?? []}
          onChange={(items) => onChange(field.name, items)}
        />
      );

    case 'tel':
      return (
        <CampoTelefono
          label={tr(field.label)}
          required={field.required}
          error={errore}
          hint={tr(field.hint)}
          placeholder={tr(field.placeholder)}
          value={str}
          onChange={(v) => onChange(field.name, v)}
          onBlur={() => setToccato(true)}
        />
      );

    default:
      return (
        <Input
          label={tr(field.label)}
          required={field.required}
          error={errore}
          hint={tr(field.hint)}
          type={field.kind === 'url' ? 'url' : field.kind === 'email' ? 'email' : 'text'}
          placeholder={tr(field.placeholder)}
          maxLength={field.maxLength}
          value={str}
          onChange={(e) => onChange(field.name, e.target.value)}
          onBlur={() => {
            // "www.esempio.it" diventa "https://www.esempio.it" uscendo dal campo.
            if (field.kind === 'url' && str) {
              const completo = normalizzaLink(str);
              if (completo !== str) onChange(field.name, completo);
            }
            setToccato(true);
          }}
        />
      );
  }
}

/** Lista di link riordinabile — builder "Più Links" e "Link Social". */
function LinkList({
  label,
  items,
  onChange,
}: {
  label: string;
  items: LinkItem[];
  onChange: (items: LinkItem[]) => void;
}) {
  const tr = useT();
  const update = (id: string, patch: Partial<LinkItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div>
      <p className="mb-2 text-body font-medium text-ink">{tr(label)}</p>

      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-2 rounded-input border border-line bg-surface px-3 py-2.5"
          >
            <GripVertical size={15} className="shrink-0 text-ink-subtle" aria-hidden />
            <div className="grid grid-cols-1 min-w-0 flex-1 gap-1.5 sm:grid-cols-2">
              <input
                aria-label={tr("Etichetta del link")}
                value={item.label}
                onChange={(e) => update(item.id, { label: e.target.value })}
                placeholder={tr("Etichetta")}
                className="min-w-0 bg-transparent text-body font-semibold text-ink focus:outline-none"
              />
              <input
                aria-label={tr("URL del link")}
                value={item.url}
                onChange={(e) => update(item.id, { url: e.target.value })}
                placeholder={tr("https://esempio.it")}
                className="min-w-0 bg-transparent text-label text-ink-muted focus:outline-none"
              />
            </div>
            <button
              type="button"
              aria-label={tr('Elimina {nome}', { nome: item.label || 'link' })}
              onClick={() => onChange(items.filter((i) => i.id !== item.id))}
              className="shrink-0 rounded-input p-1.5 text-ink-subtle transition-colors hover:bg-red-100 hover:text-red-500"
            >
              <Trash2 size={15} />
            </button>
          </li>
        ))}
      </ul>

      {items.length === 0 && (
        <p className="rounded-input border border-dashed border-line-strong px-4 py-5 text-center text-label text-ink-subtle">
          {tr("Nessun link aggiunto. Inizia dal pulsante qui sotto.")}
        </p>
      )}

      <Button
        variant="ghost"
        size="sm"
        uppercase={false}
        className="mt-2 text-indigo-500"
        iconLeft={<Plus size={15} />}
        onClick={() =>
          onChange([
            ...items,
            { id: `l${Date.now()}`, label: '', url: '' },
          ])
        }
      >
        {tr("Aggiungi un altro link")}
      </Button>
    </div>
  );
}

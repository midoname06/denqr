'use client';

import { useState } from 'react';
import { Clock, Globe2, Hash, Lock, MapPin, Plus, Radar, Trash2 } from 'lucide-react';
import { Input, Select } from '@/components/ui/Field';
import { useSession } from '@/hooks/useSession';
import { OPZIONI_FUSO, OPZIONI_LINGUA, OPZIONI_PAESE, fusoDelBrowser } from '@/utils/locales';
import { MapPicker } from './MapPicker';
import { FunzionePremiumDialog, type FunzioneBloccata } from './FunzionePremiumDialog';

export type SmartTipo = 'location' | 'scans' | 'time' | 'language' | 'geofence';

/**
 * Una riga del builder. I campi usati dipendono dal tipo scelto in cima:
 * `qrService.splitFormData` la traduce nella `Rule` vera del motore
 * (`packages/core/src/rules.ts`) al momento della generazione.
 */
export interface SmartRuleDraft {
  id: string;
  /** location */
  paese?: string;
  citta?: string;
  /** language */
  lingua?: string;
  /** time */
  daOra?: string;
  aOra?: string;
  /** scans */
  scansioni?: string;
  /** geofence */
  indirizzo?: string;
  lat?: number | null;
  lng?: number | null;
  raggio?: string;
  url: string;
}

interface ConfigTipo {
  value: SmartTipo;
  label: string;
  icon: typeof MapPin;
  /** Etichetta dei blocchi numerati, come "URL per posizione 1". */
  blocco: string;
  etichettaDefault: string;
  aiutoDefault: string;
}

const TIPI: ConfigTipo[] = [
  {
    value: 'location',
    label: 'Posizione',
    icon: MapPin,
    blocco: 'URL per posizione',
    etichettaDefault: 'URL predefinito',
    aiutoDefault: 'Usato quando non conosciamo il paese di chi scansiona o nessuna regola corrisponde.',
  },
  {
    value: 'scans',
    label: 'Numero di scansioni',
    icon: Hash,
    blocco: 'URL per soglia',
    etichettaDefault: 'URL di partenza',
    aiutoDefault: 'Usato finché non viene raggiunta la prima soglia di scansioni.',
  },
  {
    value: 'time',
    label: 'Orario',
    icon: Clock,
    blocco: 'URL per fascia oraria',
    etichettaDefault: 'URL predefinito',
    aiutoDefault: 'Usato quando l’ora della scansione non rientra in nessuna fascia.',
  },
  {
    value: 'language',
    label: 'Lingua',
    icon: Globe2,
    blocco: 'URL per lingua',
    etichettaDefault: 'URL predefinito',
    aiutoDefault: 'Usato quando la lingua del dispositivo non è fra quelle elencate.',
  },
  {
    value: 'geofence',
    label: 'Geo-Fencing',
    icon: Radar,
    blocco: 'URL per area',
    etichettaDefault: 'URL predefinito',
    aiutoDefault: 'Usato quando la scansione avviene fuori da tutte le aree indicate.',
  },
];

/**
 * SmartUrlField — Passo 1 del tipo "Smart URL", con la stessa struttura del
 * generatore di riferimento: si sceglie *una* dimensione in cima ("Tipo"),
 * si indica l'URL predefinito e si aggiungono blocchi numerati, uno per
 * ogni destinazione alternativa.
 *
 * Il motore che valuta le regole a ogni scansione è reale
 * (`packages/core/src/rules.ts`, valutato in `apps/redirect`): paese,
 * città, lingua, fascia oraria (nel fuso scelto), numero di scansioni e
 * geo-fencing sono tutti supportati lato server.
 *
 * `smart_url` è una funzione di piano (Pro in su): il form resta visibile e
 * spiega perché è bloccato al primo tentativo, invece di sparire.
 */
export function SmartUrlField({
  url,
  tipo,
  timezone,
  rules,
  onChangeUrl,
  onChangeTipo,
  onChangeTimezone,
  onChangeRules,
}: {
  url: string;
  tipo: SmartTipo | '';
  timezone: string;
  rules: SmartRuleDraft[];
  onChangeUrl: (v: string) => void;
  onChangeTipo: (v: SmartTipo | '') => void;
  onChangeTimezone: (v: string) => void;
  onChangeRules: (rules: SmartRuleDraft[]) => void;
}) {
  const { status: sessionStatus, me } = useSession({ redirect: false });
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);

  const puoUsare = Boolean(me?.entitlements.features.smart_url);
  const config = TIPI.find((t) => t.value === tipo) ?? null;

  const perchePuoiNo = (): FunzioneBloccata | null => {
    if (sessionStatus !== 'unauthenticated' && !me) return null; // sessione ignota
    if (!me) {
      return {
        titolo: 'Serve un account per lo Smart URL',
        testo: 'Le regole si salvano sul tuo QR Code: serve un profilo a cui appartenere.',
        motivo: 'registrati',
      };
    }
    if (!puoUsare) {
      return {
        titolo: 'Lo Smart URL è del piano Pro',
        testo:
          'Con il tuo piano attuale il QR porta sempre alla stessa destinazione. Dal piano Pro puoi mandare chi scansiona su indirizzi diversi per posizione, lingua, orario, numero di scansioni o area geografica.',
        motivo: 'piano',
      };
    }
    return null;
  };

  /** Ogni interazione che crea regole passa da qui: se il piano non basta,
      si spiega invece di lasciare che l'utente compili a vuoto. */
  const seSbloccato = (azione: () => void) => {
    const motivo = perchePuoiNo();
    if (motivo) {
      setBloccata(motivo);
      return;
    }
    azione();
  };

  const cambiaTipo = (nuovo: SmartTipo | '') => {
    if (!nuovo) {
      onChangeTipo('');
      onChangeRules([]);
      return;
    }
    seSbloccato(() => {
      onChangeTipo(nuovo);
      // Le regole del tipo precedente non hanno senso qui: si riparte da una.
      onChangeRules([{ id: `r${Date.now()}`, url: '' }]);
      if (nuovo === 'time' && !timezone) onChangeTimezone(fusoDelBrowser());
    });
  };

  const aggiungi = () =>
    seSbloccato(() => onChangeRules([...rules, { id: `r${Date.now()}`, url: '' }]));

  const aggiorna = (id: string, patch: Partial<SmartRuleDraft>) =>
    onChangeRules(rules.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const rimuovi = (id: string) => onChangeRules(rules.filter((r) => r.id !== id));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
        <Select
          label="Tipo"
          value={tipo}
          onChange={(e) => cambiaTipo(e.target.value as SmartTipo | '')}
          placeholder="Seleziona…"
          options={TIPI.map((t) => ({ value: t.value, label: t.label }))}
        />
        <Input
          label={config?.etichettaDefault ?? 'URL predefinito'}
          required
          placeholder="https://www.esempio.it"
          hint={config?.aiutoDefault ?? 'La destinazione del QR Code.'}
          value={url}
          onChange={(e) => onChangeUrl(e.target.value)}
        />
      </div>

      {config?.value === 'time' && (
        <Select
          label="Fuso orario"
          hint="Tutte le fasce orarie qui sotto sono lette in questo fuso, non in quello di chi scansiona."
          value={timezone || fusoDelBrowser()}
          onChange={(e) => onChangeTimezone(e.target.value)}
          options={OPZIONI_FUSO}
        />
      )}

      {config && (
        <div className="space-y-3">
          {rules.map((r, i) => (
            <BloccoRegola
              key={r.id}
              config={config}
              numero={i + 1}
              regola={r}
              onAggiorna={(patch) => aggiorna(r.id, patch)}
              onRimuovi={rules.length > 1 ? () => rimuovi(r.id) : undefined}
            />
          ))}

          <button
            type="button"
            onClick={aggiungi}
            className="flex w-full items-center justify-center gap-1.5 rounded-input border border-dashed border-line-strong py-3 text-[12.5px] font-semibold text-indigo-500 transition-colors hover:border-indigo-500 hover:bg-indigo-100/30"
          >
            <Plus size={15} aria-hidden />
            Aggiungi un’altra destinazione
            {!puoUsare && <Lock size={12} className="text-ink-subtle" aria-hidden />}
          </button>
        </div>
      )}

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />
    </div>
  );
}

/** Un blocco numerato: intestazione scura, campi del tipo, cestino. */
function BloccoRegola({
  config,
  numero,
  regola,
  onAggiorna,
  onRimuovi,
}: {
  config: ConfigTipo;
  numero: number;
  regola: SmartRuleDraft;
  onAggiorna: (patch: Partial<SmartRuleDraft>) => void;
  onRimuovi?: () => void;
}) {
  const Icona = config.icon;
  /* Stessa validazione del riferimento: una fascia che finisce prima di
     iniziare non è una fascia. Il controllo sta qui perché è l'unico punto
     che conosce entrambi gli orari. */
  const orarioStorto =
    config.value === 'time' &&
    Boolean(regola.daOra && regola.aOra) &&
    regola.aOra! <= regola.daOra!;

  return (
    <div className="overflow-hidden rounded-input border border-line">
      <div className="flex items-center justify-between gap-3 bg-navy-900 px-3.5 py-2">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-white">
          <Icona size={13} aria-hidden />
          {config.blocco} {numero}
        </span>
        {onRimuovi && (
          <button
            type="button"
            aria-label={`Rimuovi ${config.blocco.toLowerCase()} ${numero}`}
            onClick={onRimuovi}
            className="rounded-input p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <div className="space-y-3 p-3.5">
        {config.value === 'location' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Paese"
              value={regola.paese ?? ''}
              onChange={(e) => onAggiorna({ paese: e.target.value })}
              placeholder="Seleziona…"
              options={OPZIONI_PAESE}
            />
            <Input
              label="Città (opzionale)"
              placeholder="Es. Milano"
              hint="Lasciala vuota per valere su tutto il paese."
              value={regola.citta ?? ''}
              onChange={(e) => onAggiorna({ citta: e.target.value })}
            />
          </div>
        )}

        {config.value === 'language' && (
          <Select
            label="Lingua"
            value={regola.lingua ?? ''}
            onChange={(e) => onAggiorna({ lingua: e.target.value })}
            placeholder="Seleziona…"
            options={OPZIONI_LINGUA}
          />
        )}

        {config.value === 'time' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Dalle (formato 24 ore)"
              type="time"
              value={regola.daOra ?? ''}
              onChange={(e) => onAggiorna({ daOra: e.target.value })}
            />
            <Input
              label="Alle (formato 24 ore)"
              type="time"
              value={regola.aOra ?? ''}
              error={orarioStorto ? 'L’orario di fine deve venire dopo quello di inizio.' : undefined}
              onChange={(e) => onAggiorna({ aOra: e.target.value })}
            />
          </div>
        )}

        {config.value === 'scans' && (
          <Input
            label="Dopo quante scansioni"
            type="number"
            min={1}
            placeholder="100"
            hint="Raggiunta questa soglia, il QR inizia a puntare all’indirizzo qui sotto."
            value={regola.scansioni ?? ''}
            onChange={(e) => onAggiorna({ scansioni: e.target.value })}
          />
        )}

        {config.value === 'geofence' && (
          <div className="space-y-3">
            <MapPicker
              value={{
                address: regola.indirizzo ?? '',
                lat: regola.lat ?? null,
                lng: regola.lng ?? null,
              }}
              onChange={(p) => onAggiorna({ indirizzo: p.address, lat: p.lat, lng: p.lng })}
              height={240}
            />
            {/* Le coordinate le mostra già la mappa qui sopra: ripeterle in
                due campi di sola lettura sarebbe solo rumore. */}
            <Input
              label="Raggio (metri)"
              type="number"
              min={10}
              placeholder="500"
              hint="L’area attorno al punto scelto entro cui vale questa destinazione."
              value={regola.raggio ?? ''}
              onChange={(e) => onAggiorna({ raggio: e.target.value })}
            />
          </div>
        )}

        <Input
          label="Vai a"
          placeholder="https://…"
          value={regola.url}
          onChange={(e) => onAggiorna({ url: e.target.value })}
        />
      </div>
    </div>
  );
}

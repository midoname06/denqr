'use client';

import { useState } from 'react';
import { Clock, Globe2, Hash, Lock, MapPin, Plus, Radar, Repeat, Trash2 } from 'lucide-react';
import { Input, Select } from '@/components/ui/Field';
import { Checkbox } from '@/components/ui/RadioCard';
import { useSession } from '@/hooks/useSession';
import { CITTA, REGIONI } from '@/utils/geografia';
import { OPZIONI_FUSO, OPZIONI_LINGUA, OPZIONI_PAESE, fusoDelBrowser } from '@/utils/locales';
import { MapPicker } from './MapPicker';
import { FunzionePremiumDialog, type FunzioneBloccata } from './FunzionePremiumDialog';
import { useT } from '@/i18n/Traduzioni';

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
  regione?: string;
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
  loop,
  rules,
  onChangeUrl,
  onChangeTipo,
  onChangeTimezone,
  onChangeLoop,
  onChangeRules,
}: {
  url: string;
  tipo: SmartTipo | '';
  timezone: string;
  /** "Scan loop": lunghezza del ciclo in scansioni; vuoto = nessun ciclo. */
  loop: string;
  rules: SmartRuleDraft[];
  onChangeUrl: (v: string) => void;
  onChangeTipo: (v: SmartTipo | '') => void;
  onChangeTimezone: (v: string) => void;
  onChangeLoop: (v: string) => void;
  onChangeRules: (rules: SmartRuleDraft[]) => void;
}) {
  const tr = useT();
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
      if (nuovo !== 'scans') onChangeLoop('');
    });
  };

  /* Soglia più alta fra le regole: il ciclo deve durare almeno fino a lì,
     altrimenti l'ultima destinazione non verrebbe mai raggiunta. */
  const sogliaMassima = rules.reduce((max, r) => Math.max(max, Number(r.scansioni) || 0), 0);
  const cicloTroppoCorto = loop !== '' && Number(loop) <= sogliaMassima;

  const aggiungi = () =>
    seSbloccato(() => onChangeRules([...rules, { id: `r${Date.now()}`, url: '' }]));

  const aggiorna = (id: string, patch: Partial<SmartRuleDraft>) =>
    onChangeRules(rules.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const rimuovi = (id: string) => onChangeRules(rules.filter((r) => r.id !== id));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
        <Select
          label={tr("Tipo")}
          value={tipo}
          onChange={(e) => cambiaTipo(e.target.value as SmartTipo | '')}
          placeholder={tr("Seleziona…")}
          options={TIPI.map((t) => ({ value: t.value, label: t.label }))}
        />
        <Input
          label={config?.etichettaDefault ? tr(config.etichettaDefault) : tr("URL predefinito")}
          required
          placeholder={tr("https://www.esempio.it")}
          hint={config?.aiutoDefault ? tr(config.aiutoDefault) : tr("La destinazione del QR Code.")}
          value={url}
          onChange={(e) => onChangeUrl(e.target.value)}
        />
      </div>

      {config?.value === 'time' && (
        <Select
          label={tr("Fuso orario")}
          hint={tr("Tutte le fasce orarie qui sotto sono lette in questo fuso, non in quello di chi scansiona.")}
          value={timezone || fusoDelBrowser()}
          onChange={(e) => onChangeTimezone(e.target.value)}
          options={OPZIONI_FUSO}
        />
      )}

      {config?.value === 'scans' && (
        <div className="rounded-input border border-line bg-canvas p-3.5">
          <Checkbox
            checked={loop !== ''}
            onChange={(on) => onChangeLoop(on ? String(Math.max(sogliaMassima * 2, 2)) : '')}
            label={
              <span className="flex items-center gap-1.5 font-semibold">
                <Repeat size={13} aria-hidden />
                {tr("Ricomincia da capo (scan loop)")}
              </span>
            }
          />
          <p className="mt-1 pl-[26px] text-label text-ink-muted">
            {tr("Raggiunta la fine del ciclo, il QR torna all’URL di partenza e le soglie ripartono da zero. Utile per alternare più offerte nel tempo.")}
          </p>
          {loop !== '' && (
            <Input
              containerClassName="mt-3 max-w-[260px]"
              label={tr("Lunghezza del ciclo (scansioni)")}
              type="number"
              min={2}
              value={loop}
              error={cicloTroppoCorto ? tr('Deve essere maggiore dell’ultima soglia ({soglia}).', { soglia: sogliaMassima }) : undefined}
              hint={!cicloTroppoCorto ? tr("Dopo questo numero di scansioni si riparte dalla prima destinazione.") : undefined}
              onChange={(e) => onChangeLoop(e.target.value)}
            />
          )}
        </div>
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
            className="flex w-full items-center justify-center gap-1.5 rounded-input border border-dashed border-line-strong py-3 text-label font-semibold text-indigo-500 transition-colors hover:border-indigo-500 hover:bg-indigo-100/30"
          >
            <Plus size={15} aria-hidden />
            {tr("Aggiungi un’altra destinazione")}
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
  const tr = useT();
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
        <span className="flex items-center gap-1.5 text-label font-semibold text-white">
          <Icona size={13} aria-hidden />
          {config.blocco} {tr(numero)}
        </span>
        {onRimuovi && (
          <button
            type="button"
            aria-label={tr('Rimuovi {cosa} {numero}', { cosa: tr(config.blocco).toLowerCase(), numero })}
            onClick={onRimuovi}
            className="rounded-input p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <div className="space-y-3 p-3.5">
        {config.value === 'location' && <CampiPosizione regola={regola} onAggiorna={onAggiorna} />}

        {config.value === 'language' && (
          <Select
            label={tr("Lingua")}
            value={regola.lingua ?? ''}
            onChange={(e) => onAggiorna({ lingua: e.target.value })}
            placeholder={tr("Seleziona…")}
            options={OPZIONI_LINGUA}
          />
        )}

        {config.value === 'time' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label={tr("Dalle (formato 24 ore)")}
              type="time"
              value={regola.daOra ?? ''}
              onChange={(e) => onAggiorna({ daOra: e.target.value })}
            />
            <Input
              label={tr("Alle (formato 24 ore)")}
              type="time"
              value={regola.aOra ?? ''}
              error={orarioStorto ? 'L’orario di fine deve venire dopo quello di inizio.' : undefined}
              onChange={(e) => onAggiorna({ aOra: e.target.value })}
            />
          </div>
        )}

        {config.value === 'scans' && (
          <Input
            label={tr("Dopo quante scansioni")}
            type="number"
            min={1}
            placeholder="100"
            hint={tr("Raggiunta questa soglia, il QR inizia a puntare all’indirizzo qui sotto.")}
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
              label={tr("Raggio (metri)")}
              type="number"
              min={10}
              placeholder="500"
              hint={tr("L’area attorno al punto scelto entro cui vale questa destinazione.")}
              value={regola.raggio ?? ''}
              onChange={(e) => onAggiorna({ raggio: e.target.value })}
            />
          </div>
        )}

        <Input
          label={tr("Vai a")}
          placeholder={tr("https://…")}
          value={regola.url}
          onChange={(e) => onAggiorna({ url: e.target.value })}
        />
      </div>
    </div>
  );
}

/**
 * Paese / Regione / Città, come nel riferimento. Regione e città sono a
 * menu per i paesi che conosciamo (`utils/geografia.ts`), altrimenti a
 * testo libero: il confronto avviene coi nomi che scrive il GeoIP, in
 * inglese, quindi le opzioni proposte sono quelle "giuste" per il motore.
 */
function CampiPosizione({
  regola,
  onAggiorna,
}: {
  regola: SmartRuleDraft;
  onAggiorna: (patch: Partial<SmartRuleDraft>) => void;
}) {
  const tr = useT();
  const paese = regola.paese ?? '';
  const regioni = REGIONI[paese];
  const citta = CITTA[paese];
  const listaCitta = `citta-${regola.id}`;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <Select
        label={tr("Paese")}
        value={paese}
        onChange={(e) => onAggiorna({ paese: e.target.value, regione: '', citta: '' })}
        placeholder={tr("Seleziona…")}
        options={OPZIONI_PAESE}
      />
      {regioni ? (
        <Select
          label={tr("Regione (opzionale)")}
          value={regola.regione ?? ''}
          onChange={(e) => onAggiorna({ regione: e.target.value })}
          placeholder={tr("Tutte")}
          options={regioni.map((r) => ({ value: r.value, label: r.label }))}
        />
      ) : (
        <Input
          label={tr("Regione (opzionale)")}
          placeholder={tr("Es. Bavaria")}
          hint={tr("In inglese, come la chiama il GeoIP.")}
          value={regola.regione ?? ''}
          onChange={(e) => onAggiorna({ regione: e.target.value })}
        />
      )}
      <Input
        label={tr("Città (opzionale)")}
        placeholder={citta ? tr("Scegli o scrivi…") : tr("Es. Milan")}
        hint={tr("Vuota = tutta la regione o il paese.")}
        list={citta ? listaCitta : undefined}
        autoComplete="off"
        value={regola.citta ?? ''}
        onChange={(e) => onAggiorna({ citta: e.target.value })}
      />
      {citta && (
        <datalist id={listaCitta}>
          {citta.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      )}
    </div>
  );
}

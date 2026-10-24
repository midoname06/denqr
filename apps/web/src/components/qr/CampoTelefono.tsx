'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { getCountries, getCountryCallingCode, getExampleNumber, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/min';
import esempiCellulari from 'libphonenumber-js/mobile/examples';
import { Field } from '@/components/ui/Field';
import { REDIRECT_URL } from '@/lib/api';
import { cn } from '@/utils/cn';
import { useLingua, useT } from '@/i18n/Traduzioni';

/**
 * Numero di telefono con bandiera e prefisso. Il valore resta una sola
 * stringa internazionale ("+39 3311234567"), identica a quella che l'utente
 * scriveva a mano prima: i payload di WhatsApp e SMS non cambiano.
 *
 * Il paese di partenza segue la lingua della pagina; l'IP (servizio di
 * redirect, `/geo/paese`) lo affina solo se è un paese di quella lingua. Se il
 * numero esiste già o l'utente ha scelto un paese, non si tocca più.
 */

const CHIAVE_PAESE = 'denqr:paese-ip';

const NOMI = (() => {
  try {
    return new Intl.DisplayNames(['it'], { type: 'region' });
  } catch {
    return null;
  }
})();

const nomePaese = (cc: string) => NOMI?.of(cc) ?? cc;

const PAESI = getCountries()
  .map((cc) => ({ cc, nome: nomePaese(cc), prefisso: getCountryCallingCode(cc) }))
  .sort((a, b) => a.nome.localeCompare(b.nome, 'it'));

const PAESI_PER_CODICE = new Map(PAESI.map((p) => [p.cc as string, p]));

function Bandiera({ cc, className }: { cc: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${cc}.svg`}
      alt=""
      width={22}
      height={16}
      loading="lazy"
      className={cn('h-4 w-[22px] shrink-0 rounded-[3px] object-cover ring-1 ring-black/10', className)}
    />
  );
}

/** Paese dalla lingua del browser ("it-IT" → IT): ripiego se l'IP non basta. */
function paeseDalBrowser(): string | null {
  if (typeof navigator === 'undefined') return null;
  for (const lingua of navigator.languages ?? [navigator.language]) {
    const regione = lingua.split('-')[1]?.toUpperCase();
    if (regione && PAESI_PER_CODICE.has(regione)) return regione;
  }
  return null;
}

/** Nomi dei paesi nella lingua della pagina ("Germany", "Alemania"…), ordinati per quella. */
function paesiNellaLingua(lingua: string) {
  let nomi: Intl.DisplayNames | null = null;
  try {
    nomi = new Intl.DisplayNames([lingua], { type: 'region' });
  } catch {
    /* browser vecchio: restano i nomi italiani */
  }
  return PAESI.map((p) => ({ ...p, nome: nomi?.of(p.cc) ?? p.nome })).sort((a, b) => a.nome.localeCompare(b.nome, lingua));
}

/** Paese "di casa" di ogni lingua del sito: la bandiera di partenza del campo. */
const PAESE_DELLA_LINGUA: Record<string, string> = { it: 'IT', en: 'GB', es: 'ES', fr: 'FR', de: 'DE' };
/** Paesi che parlano ogni lingua: se l'IP è uno di questi, vince l'IP (es. /en dagli USA → US). */
const PAESI_DELLA_LINGUA: Record<string, string[]> = {
  it: ['IT', 'CH', 'SM', 'VA'],
  en: ['GB', 'US', 'IE', 'CA', 'AU', 'NZ', 'ZA', 'IN', 'SG', 'MT', 'PH', 'NG', 'KE'],
  es: ['ES', 'MX', 'AR', 'CO', 'CL', 'PE', 'VE', 'EC', 'GT', 'CU', 'BO', 'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA', 'UY', 'PR'],
  fr: ['FR', 'BE', 'CH', 'CA', 'LU', 'MC', 'SN', 'CI', 'MA', 'TN', 'DZ', 'CM'],
  de: ['DE', 'AT', 'CH', 'LI', 'LU'],
};

/** Bandiera di partenza: l'IP se è di un paese di quella lingua, altrimenti il paese della lingua. */
function paesePerLingua(lingua: string, daIp: string | null): string {
  if (daIp && PAESI_DELLA_LINGUA[lingua]?.includes(daIp)) return daIp;
  return PAESE_DELLA_LINGUA[lingua] ?? daIp ?? 'IT';
}

let richiestaPaese: Promise<string | null> | null = null;

/** Paese dall'IP; una sola richiesta per sessione, condivisa fra i campi. */
function paeseDaIp(): Promise<string | null> {
  try {
    const salvato = sessionStorage.getItem(CHIAVE_PAESE);
    if (salvato) return Promise.resolve(salvato);
  } catch {
    /* storage non disponibile: si chiede comunque */
  }
  richiestaPaese ??= fetch(`${REDIRECT_URL}/geo/paese`)
    .then((r) => (r.ok ? (r.json() as Promise<{ country: string | null }>) : null))
    .then((d) => {
      const cc = d?.country?.toUpperCase() ?? null;
      const valido = cc && PAESI_PER_CODICE.has(cc) ? cc : null;
      if (valido) {
        try {
          sessionStorage.setItem(CHIAVE_PAESE, valido);
        } catch {
          /* ignorato */
        }
      }
      return valido;
    })
    .catch(() => null);
  return richiestaPaese;
}

/** Paese e parte nazionale di un numero già scritto in forma internazionale. */
function leggiNumero(valore: string, ripiego: string): { cc: string; nazionale: string } {
  const v = valore.trim();
  if (!v.startsWith('+')) return { cc: ripiego, nazionale: v };
  const n = parsePhoneNumberFromString(v);
  if (n) {
    // +1 e simili sono condivisi da più paesi: se quello scelto ha lo stesso
    // prefisso lo si mantiene, altrimenti il primo che libphonenumber indica.
    const cc =
      n.country && n.country !== ripiego && getCountryCallingCode(ripiego as CountryCode) === n.countryCallingCode
        ? ripiego
        : (n.country ?? ripiego);
    return { cc, nazionale: n.nationalNumber };
  }
  const prefisso = `+${PAESI_PER_CODICE.get(ripiego)?.prefisso ?? ''}`;
  return { cc: ripiego, nazionale: v.startsWith(prefisso) ? v.slice(prefisso.length).trim() : v.replace(/^\+/, '') };
}

export interface CampoTelefonoProps {
  label?: string;
  value: string;
  onChange: (valore: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  onBlur?: () => void;
}

export function CampoTelefono({ label, value, onChange, placeholder, required, error, hint, onBlur }: CampoTelefonoProps) {
  const tr = useT();
  const id = useId();
  const contenitore = useRef<HTMLDivElement>(null);
  const [aperto, setAperto] = useState(false);
  const [cerca, setCerca] = useState('');
  const [scelto, setScelto] = useState<string | null>(null);
  const [rilevato, setRilevato] = useState<string | null>(null);

  /* Paese: scelto a mano > dal numero già scritto > lingua della pagina
     (con l'IP solo se è un paese di quella lingua) > IT. Su /en dall'Italia
     la bandiera è quella inglese, non italiana. */
  const lingua = useLingua();
  useEffect(() => {
    let vivo = true;
    void paeseDaIp().then((cc) => vivo && setRilevato(paesePerLingua(lingua, cc ?? paeseDalBrowser())));
    return () => {
      vivo = false;
    };
  }, [lingua]);
  const paesi = useMemo(() => paesiNellaLingua(lingua), [lingua]);
  const nomeIn = (codice: string) => paesi.find((p) => p.cc === codice)?.nome ?? nomePaese(codice);

  const ripiego = rilevato ?? PAESE_DELLA_LINGUA[lingua] ?? 'IT';
  const letto = useMemo(() => leggiNumero(value, scelto ?? ripiego), [value, scelto, ripiego]);
  const cc = scelto && !value.trim().startsWith('+') ? scelto : letto.cc;
  const prefisso = PAESI_PER_CODICE.get(cc)?.prefisso ?? '39';

  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: MouseEvent) => {
      if (!contenitore.current?.contains(e.target as Node)) setAperto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAperto(false);
    document.addEventListener('mousedown', fuori);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', fuori);
      document.removeEventListener('keydown', esc);
    };
  }, [aperto]);

  const componi = (paese: string, nazionale: string) => {
    const cifre = nazionale.replace(/[^\d\s().-]/g, '').trim();
    onChange(cifre ? `+${PAESI_PER_CODICE.get(paese)?.prefisso ?? prefisso} ${cifre}` : '');
  };

  const scrivi = (testo: string) => {
    // Incollare "+44 7700 900123" cambia paese da solo.
    if (testo.trim().startsWith('+')) {
      onChange(testo);
      const n = parsePhoneNumberFromString(testo);
      if (n?.country) setScelto(n.country);
      return;
    }
    componi(cc, testo);
  };

  const scegli = (paese: string) => {
    setScelto(paese);
    setAperto(false);
    setCerca('');
    if (letto.nazionale) componi(paese, letto.nazionale);
  };

  const elenco = useMemo(() => {
    const q = cerca.trim().toLowerCase().replace(/^\+/, '');
    const filtrati = q
      ? paesi.filter((p) => p.nome.toLowerCase().includes(q) || p.cc.toLowerCase() === q || p.prefisso.startsWith(q))
      : paesi;
    if (q || !rilevato) return filtrati;
    // In cima il paese rilevato, poi tutti gli altri.
    const primo = paesi.find((p) => p.cc === rilevato);
    return primo ? [primo, ...filtrati.filter((p) => p.cc !== rilevato)] : filtrati;
  }, [cerca, rilevato, paesi]);

  return (
    <Field label={tr(label)} required={required} hint={tr(hint)} error={error} htmlFor={id}>
      <div ref={contenitore} className="relative">
        <div
          className={cn(
            'flex h-11 items-stretch rounded-[10px] border bg-surface transition-[border-color,box-shadow] duration-150',
            'focus-within:border-ink focus-within:ring-[3px] focus-within:ring-yellow-500/60',
            error ? 'border-red-500' : 'border-ink hover:shadow-[0_0_0_1px_var(--color-ink)]',
          )}
        >
          <button
            type="button"
            onClick={() => setAperto((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={aperto}
            aria-label={tr('Paese del numero: {paese}, prefisso +{prefisso}', { paese: nomeIn(cc), prefisso })}
            className="flex shrink-0 items-center gap-2 rounded-l-[9px] border-r border-line px-3 text-body-lg text-ink transition-colors hover:bg-canvas"
          >
            <Bandiera cc={cc} />
            <span className="tabular-nums">+{tr(prefisso)}</span>
            <ChevronDown size={16} className={cn('text-ink-subtle transition-transform', aperto && 'rotate-180')} aria-hidden />
          </button>
          <input
            id={id}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required={required}
            /* Segnaposto del paese della bandiera: quello passato dal builder è
               un numero italiano, e su una bandiera inglese o tedesca non ha senso. */
            placeholder={
              cc === 'IT'
                ? (placeholder?.replace(/^\+\d+\s*/, '') ?? '331 123 4567')
                : (getExampleNumber(cc as CountryCode, esempiCellulari)?.formatNational() ?? placeholder?.replace(/^\+\d+\s*/, ''))
            }
            value={letto.nazionale}
            onChange={(e) => scrivi(e.target.value)}
            onBlur={onBlur}
            aria-invalid={error ? true : undefined}
            className="min-w-0 flex-1 rounded-r-[9px] bg-transparent px-3 text-body-lg text-ink outline-none placeholder:text-ink-subtle"
          />
        </div>

        {aperto && (
          <div className="absolute left-0 top-[calc(100%+6px)] z-30 w-full min-w-[280px] overflow-hidden rounded-card border border-line bg-surface shadow-raised">
            <div className="flex items-center gap-2 border-b border-line px-3">
              <Search size={15} className="text-ink-subtle" aria-hidden />
              <input
                autoFocus
                value={cerca}
                onChange={(e) => setCerca(e.target.value)}
                placeholder={tr("Cerca paese o prefisso")}
                aria-label={tr("Cerca paese o prefisso")}
                className="h-10 w-full bg-transparent text-body text-ink outline-none placeholder:text-ink-subtle"
              />
            </div>
            <ul role="listbox" aria-label={tr("Paesi")} className="max-h-64 overflow-y-auto py-1">
              {elenco.map((p) => (
                <li key={p.cc} role="option" aria-selected={p.cc === cc}>
                  <button
                    type="button"
                    onClick={() => scegli(p.cc)}
                    className={cn(
                      'flex w-full items-center gap-3 px-3 py-2 text-left text-body text-ink transition-colors hover:bg-canvas',
                      p.cc === cc && 'bg-canvas font-semibold',
                    )}
                  >
                    <Bandiera cc={p.cc} />
                    <span className="min-w-0 flex-1 truncate">{p.nome}</span>
                    <span className="text-ink-muted tabular-nums">+{p.prefisso}</span>
                  </button>
                </li>
              ))}
              {elenco.length === 0 && <li className="px-3 py-3 text-body text-ink-muted">{tr("Nessun paese trovato.")}</li>}
            </ul>
          </div>
        )}
      </div>
    </Field>
  );
}

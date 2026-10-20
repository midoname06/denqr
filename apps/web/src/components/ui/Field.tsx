'use client';

import { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type {
  ChangeEvent,
  InputHTMLAttributes,
  KeyboardEvent,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, CircleAlert, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/* -------------------------------------------------------------------------
   Primitive di form, stile "pulito" da app moderna:
   - label 13px semibold, 6px sopra il campo
   - control alto 44px, radius 10px, fondo bianco, bordo nero netto (al
     passaggio del mouse si ispessisce a 2px senza spostare il layout)
   - focus: bordo nero + alone lime (l'unico accento del sito)
   - errore: bordo rosso, icona a destra, messaggio sotto
   - password: occhio per mostrarla; select: tendina disegnata da noi
   ------------------------------------------------------------------------- */

const CONTROL =
  'w-full h-11 rounded-[10px] border border-ink bg-surface px-3.5 text-body-lg text-ink ' +
  'placeholder:text-ink-subtle ' +
  'transition-[border-color,box-shadow,background-color] duration-150 hover:shadow-[0_0_0_1px_var(--color-ink)] ' +
  'focus:border-ink focus:outline-none focus:shadow-none focus:ring-[3px] focus:ring-yellow-500/60 ' +
  'disabled:border-line-strong disabled:bg-canvas disabled:text-ink-subtle disabled:cursor-not-allowed';

const INVALID =
  'border-red-500 bg-[#fffbfb] hover:shadow-[0_0_0_1px_var(--color-red-500)] focus:border-red-500 focus:ring-red-500/15';

export interface FieldProps {
  label?: ReactNode;
  /** Mostra l'asterisco rosso come nei mockup ("Numero WhatsApp *"). */
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  /** Contatore caratteri allineato a destra (es. "48/150"). */
  counter?: string;
  htmlFor?: string;
  /** id del messaggio sotto il campo, per `aria-describedby`. */
  messageId?: string;
  children: ReactNode;
  className?: string;
}

export function Field({
  label,
  required,
  hint,
  error,
  counter,
  htmlFor,
  messageId,
  children,
  className,
}: FieldProps) {
  const tr = useT();
  return (
    <div className={cn('flex flex-col', className)}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 text-body font-semibold text-ink">
          {tr(label)}
          {required && (
            <span className="ml-0.5 text-red-500" aria-hidden>
              *
            </span>
          )}
        </label>
      )}
      {children}
      {(hint || error || counter) && (
        <div className="mt-1.5 flex items-start justify-between gap-3">
          {/* `ink-muted` (4.76:1), non `ink-subtle`: l'hint è testo da leggere
              per evitare un errore, non un placeholder decorativo. */}
          <p
            id={messageId}
            className={cn(
              'text-label leading-snug',
              error ? 'font-medium text-red-500' : 'text-ink-muted',
            )}
          >
            {tr(error) || tr(hint)}
          </p>
          {counter && <span className="shrink-0 text-label text-ink-muted tabular-nums">{tr(counter)}</span>}
        </div>
      )}
    </div>
  );
}

/** Icona d'errore dentro il campo, a destra: tondo rosso pieno con il "!" bianco. */
function IconaErrore() {
  return (
    <CircleAlert
      size={18}
      strokeWidth={2.25}
      className="fill-red-500 text-white"
      aria-hidden
    />
  );
}

/* ---------------------------------- Input --------------------------------- */

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  counter?: string;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    counter,
    iconLeft,
    iconRight,
    required,
    className,
    containerClassName,
    id,
    type,
    ...rest
  },
  ref,
) {
  const tr = useT();
  const autoId = useId();
  const inputId = id ?? autoId;
  const msgId = `${inputId}-msg`;
  const [mostra, setMostra] = useState(false);

  /* Occhio automatico sui campi password, se la pagina non ha già messo
     un suo controllo a destra (il login ha il proprio). */
  const occhio = type === 'password' && !iconRight;
  const destra = error ? <IconaErrore /> : iconRight;
  const haDestra = Boolean(destra) || occhio;

  const control = (
    <div className="relative">
      {iconLeft && (
        <span
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-subtle"
          aria-hidden
        >
          {tr(iconLeft)}
        </span>
      )}
      <input
        ref={ref}
        id={inputId}
        type={occhio && mostra ? 'text' : type}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? msgId : undefined}
        className={cn(
          CONTROL,
          iconLeft && 'pl-10',
          haDestra && 'pr-11',
          occhio && error && 'pr-[4.5rem]',
          error && INVALID,
          className,
        )}
        {...rest}
      />
      {(destra || occhio) && (
        <span className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1 text-ink-subtle">
          {error && <span className="flex size-7 items-center justify-center">{tr(destra)}</span>}
          {!error && destra && <span className="flex items-center pr-1.5">{tr(destra)}</span>}
          {occhio && (
            <button
              type="button"
              onClick={() => setMostra((v) => !v)}
              aria-label={mostra ? tr("Nascondi password") : tr("Mostra password")}
              aria-pressed={mostra}
              aria-controls={inputId}
              className="flex size-8 items-center justify-center rounded-[8px] text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:ring-2 focus-visible:ring-ink-deep focus-visible:outline-none"
            >
              {mostra ? <EyeOff size={17} strokeWidth={1.9} /> : <Eye size={17} strokeWidth={1.9} />}
            </button>
          )}
        </span>
      )}
    </div>
  );

  if (!label && !hint && !error && !counter) {
    return containerClassName ? <div className={containerClassName}>{tr(control)}</div> : control;
  }

  return (
    <Field
      label={tr(label)}
      required={required}
      hint={tr(hint)}
      error={error}
      counter={counter}
      htmlFor={inputId}
      messageId={msgId}
      className={containerClassName}
    >
      {tr(control)}
    </Field>
  );
});

/* -------------------------------- Textarea -------------------------------- */

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  counter?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, counter, required, className, containerClassName, rows = 4, id, ...rest },
  ref,
) {
  const tr = useT();
  const autoId = useId();
  const areaId = id ?? autoId;
  const msgId = `${areaId}-msg`;
  return (
    <Field
      label={tr(label)}
      required={required}
      hint={tr(hint)}
      error={error}
      counter={counter}
      htmlFor={areaId}
      messageId={msgId}
      className={containerClassName}
    >
      <textarea
        ref={ref}
        id={areaId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? msgId : undefined}
        className={cn(CONTROL, 'h-auto resize-y py-3 leading-relaxed', error && INVALID, className)}
        {...rest}
      />
    </Field>
  );
});

/* --------------------------------- Select --------------------------------- */

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children' | 'onChange'> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  containerClassName?: string;
  /**
   * Stessa firma di un `<select>` nativo: chi la usa legge `e.target.value`.
   * La tendina è disegnata da noi, quindi l'evento è ricostruito con
   * `target`/`currentTarget` che portano `value` e `name`.
   */
  onChange?: (e: ChangeEvent<HTMLSelectElement>) => void;
}

/** Spazio tra il campo e la tendina, e margine minimo dal bordo dello schermo. */
const GAP = 6;
const MARGINE = 12;

/**
 * Tendina su misura al posto del menu nativo (che su desktop è grigio e
 * fuori stile). Resta accessibile come un listbox ARIA: frecce, Home/End,
 * Invio/Spazio per scegliere, Esc per chiudere, digitazione per saltare
 * all'opzione. La lista va in un portale con posizione fissa, così non viene
 * tagliata dai contenitori con `overflow: hidden` (schede, modali) e si apre
 * verso l'alto quando sotto non c'è spazio.
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    label,
    hint,
    error,
    options,
    placeholder,
    required,
    className,
    containerClassName,
    id,
    value,
    defaultValue,
    onChange,
    disabled,
    name,
    'aria-label': ariaLabel,
  },
  ref,
) {
  const tr = useT();
  const autoId = useId();
  const selectId = id ?? autoId;
  const listId = `${selectId}-list`;
  const msgId = `${selectId}-msg`;

  const controllato = value !== undefined;
  const [interno, setInterno] = useState(String(defaultValue ?? ''));
  const corrente = controllato ? String(value ?? '') : interno;
  const scelta = options.find((o) => o.value === corrente);

  const [aperta, setAperta] = useState(false);
  const [attiva, setAttiva] = useState(0);
  const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number; maxH: number } | null>(null);
  const bottone = useRef<HTMLButtonElement | null>(null);
  const lista = useRef<HTMLUListElement | null>(null);
  const cerca = useRef({ testo: '', timer: 0 });

  const collegaRef = useCallback(
    (el: HTMLButtonElement | null) => {
      bottone.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  const posiziona = useCallback(() => {
    const el = bottone.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const sotto = window.innerHeight - r.bottom - GAP - MARGINE;
    const sopra = r.top - GAP - MARGINE;
    const desiderata = Math.min(288, options.length * 40 + 12);
    const versoAlto = sotto < Math.min(desiderata, 200) && sopra > sotto;
    setPos({
      left: r.left,
      width: r.width,
      ...(versoAlto ? { bottom: window.innerHeight - r.top + GAP } : { top: r.bottom + GAP }),
      maxH: Math.max(140, Math.min(288, versoAlto ? sopra : sotto)),
    });
  }, [options.length]);

  const apri = () => {
    if (disabled) return;
    const i = options.findIndex((o) => o.value === corrente);
    setAttiva(i >= 0 ? i : 0);
    posiziona();
    setAperta(true);
  };

  const chiudi = (rifocalizza = true) => {
    setAperta(false);
    if (rifocalizza) bottone.current?.focus();
  };

  const scegli = (opzione: SelectOption) => {
    if (!controllato) setInterno(opzione.value);
    if (opzione.value !== corrente && onChange) {
      const target = { value: opzione.value, name: name ?? '' } as HTMLSelectElement;
      onChange({ target, currentTarget: target } as ChangeEvent<HTMLSelectElement>);
    }
    chiudi();
  };

  /* Chiusura con clic fuori, e riposizionamento se la pagina scorre. */
  useEffect(() => {
    if (!aperta) return;
    const fuori = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!bottone.current?.contains(t) && !lista.current?.contains(t)) chiudi(false);
    };
    window.addEventListener('pointerdown', fuori);
    window.addEventListener('resize', posiziona);
    window.addEventListener('scroll', posiziona, true);
    return () => {
      window.removeEventListener('pointerdown', fuori);
      window.removeEventListener('resize', posiziona);
      window.removeEventListener('scroll', posiziona, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aperta, posiziona]);

  /* L'opzione attiva resta sempre visibile mentre ci si muove con le frecce. */
  useLayoutEffect(() => {
    if (!aperta) return;
    lista.current?.querySelector<HTMLElement>(`[data-i="${attiva}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [aperta, attiva]);

  const tasti = (e: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    const n = options.length;
    if (!aperta) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        apri();
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setAttiva((i) => Math.min(n - 1, i + 1));
        return;
      case 'ArrowUp':
        e.preventDefault();
        setAttiva((i) => Math.max(0, i - 1));
        return;
      case 'Home':
        e.preventDefault();
        setAttiva(0);
        return;
      case 'End':
        e.preventDefault();
        setAttiva(n - 1);
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (options[attiva]) scegli(options[attiva]);
        return;
      case 'Escape':
        e.preventDefault();
        chiudi();
        return;
      case 'Tab':
        chiudi(false);
        return;
    }
    /* Digitazione: salta alla prima opzione che inizia con le lettere scritte. */
    if (e.key.length === 1) {
      const c = cerca.current;
      window.clearTimeout(c.timer);
      c.testo += e.key.toLowerCase();
      c.timer = window.setTimeout(() => (c.testo = ''), 600);
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(c.testo));
      if (i >= 0) setAttiva(i);
    }
  };

  const control = (
    <div className="relative">
      <button
        ref={collegaRef}
        id={selectId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={aperta}
        aria-controls={listId}
        aria-activedescendant={aperta ? `${selectId}-opt-${attiva}` : undefined}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        aria-label={tr(ariaLabel)}
        aria-describedby={error || hint ? msgId : undefined}
        disabled={disabled}
        onClick={() => (aperta ? chiudi() : apri())}
        onKeyDown={tasti}
        className={cn(
          CONTROL,
          'flex cursor-pointer items-center pr-10 text-left',
          aperta && 'ring-[3px] ring-yellow-500/60',
          error && INVALID,
          className,
        )}
      >
        <span className={cn('min-w-0 flex-1 truncate', !scelta && placeholder && 'text-ink-subtle')}>
          {tr(scelta?.label) ?? tr(placeholder) ?? tr(options[0]?.label) ?? ''}
        </span>
      </button>
      <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1.5">
        {error && <IconaErrore />}
        <ChevronDown
          size={18}
          strokeWidth={2}
          className={cn('text-ink-muted transition-transform duration-200', aperta && 'rotate-180')}
          aria-hidden
        />
      </span>
      {name && <input type="hidden" name={name} value={corrente} />}

      {aperta &&
        pos &&
        createPortal(
          <ul
            ref={lista}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={selectId}
            onKeyDown={tasti}
            style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxH }}
            className="fixed z-[110] overflow-y-auto overscroll-contain rounded-[12px] border border-line bg-surface p-1.5 shadow-[0_12px_32px_-8px_rgba(14,15,12,0.22),0_2px_6px_rgba(14,15,12,0.06)] animate-tendina"
          >
            {options.map((o, i) => {
              const sel = o.value === corrente;
              return (
                <li
                  key={o.value}
                  id={`${selectId}-opt-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={sel}
                  onPointerMove={() => setAttiva(i)}
                  onClick={() => scegli(o)}
                  className={cn(
                    'flex min-h-10 cursor-pointer items-center gap-2 rounded-[8px] px-3 py-2 text-body text-ink',
                    i === attiva && 'bg-canvas',
                    sel && 'font-semibold',
                  )}
                >
                  <span className="min-w-0 flex-1">{tr(o.label)}</span>
                  {sel && <Check size={16} strokeWidth={2.5} className="shrink-0 text-ink-deep" aria-hidden />}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </div>
  );

  if (!label && !hint && !error) {
    return containerClassName ? <div className={containerClassName}>{tr(control)}</div> : control;
  }

  return (
    <Field
      label={tr(label)}
      required={required}
      hint={tr(hint)}
      error={error}
      htmlFor={selectId}
      messageId={msgId}
      className={containerClassName}
    >
      {tr(control)}
    </Field>
  );
});

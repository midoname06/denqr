'use client';

import { forwardRef, useId } from 'react';
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

/* -------------------------------------------------------------------------
   Primitive di form. Misure prese dai mockup:
   - label 13px medium navy, 6px sotto
   - control h 44px, radius 8px, bordo #E5E7EB, sfondo bianco
   - hint 12px #94A3B8
   ------------------------------------------------------------------------- */

const CONTROL =
  'w-full h-11 rounded-input border border-line-strong bg-surface px-3.5 text-[14px] text-ink ' +
  'transition-colors duration-150 hover:border-ink-subtle ' +
  'focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ' +
  'disabled:bg-canvas disabled:text-ink-subtle disabled:cursor-not-allowed';

const INVALID = 'border-red-500 focus:border-red-500 focus:ring-red-500/20';

export interface FieldProps {
  label?: ReactNode;
  /** Mostra l'asterisco rosso come nei mockup ("Numero WhatsApp *"). */
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  /** Contatore caratteri allineato a destra (es. "48/150"). */
  counter?: string;
  htmlFor?: string;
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
  children,
  className,
}: FieldProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="mb-1.5 text-[13px] font-medium text-ink"
        >
          {label}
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
          {/* `ink-muted` (4.76:1), non `ink-subtle` (2.56:1): l'hint è testo
              da leggere per evitare un errore, non un placeholder decorativo
              — sotto la soglia ≥4.5:1 del progetto, trovato con
              `/impeccable critique` proprio su questo hint. `ink-subtle`
              resta dove serve solo un accenno visivo (placeholder, stato
              disabilitato). */}
          <p
            className={cn(
              'text-[12px] leading-snug',
              error ? 'text-red-500' : 'text-ink-muted',
            )}
          >
            {error || hint}
          </p>
          {counter && (
            <span className="shrink-0 text-[12px] text-ink-muted">
              {counter}
            </span>
          )}
        </div>
      )}
    </div>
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
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;

  const control = (
    <div className="relative">
      {iconLeft && (
        <span
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-subtle"
          aria-hidden
        >
          {iconLeft}
        </span>
      )}
      <input
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-err` : undefined}
        className={cn(
          CONTROL,
          iconLeft && 'pl-10',
          iconRight && 'pr-10',
          error && INVALID,
          className,
        )}
        {...rest}
      />
      {iconRight && (
        <span className="absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-subtle">
          {iconRight}
        </span>
      )}
    </div>
  );

  if (!label && !hint && !error && !counter) {
    return containerClassName ? (
      <div className={containerClassName}>{control}</div>
    ) : (
      control
    );
  }

  return (
    <Field
      label={label}
      required={required}
      hint={hint}
      error={error}
      counter={counter}
      htmlFor={inputId}
      className={containerClassName}
    >
      {control}
    </Field>
  );
});

/* -------------------------------- Textarea -------------------------------- */

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  counter?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      label,
      hint,
      error,
      counter,
      required,
      className,
      containerClassName,
      rows = 4,
      id,
      ...rest
    },
    ref,
  ) {
    const autoId = useId();
    const areaId = id ?? autoId;
    return (
      <Field
        label={label}
        required={required}
        hint={hint}
        error={error}
        counter={counter}
        htmlFor={areaId}
        className={containerClassName}
      >
        <textarea
          ref={ref}
          id={areaId}
          rows={rows}
          required={required}
          aria-invalid={error ? true : undefined}
          className={cn(
            CONTROL,
            'h-auto resize-y py-3 leading-relaxed',
            error && INVALID,
            className,
          )}
          {...rest}
        />
      </Field>
    );
  },
);

/* --------------------------------- Select --------------------------------- */

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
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
      ...rest
    },
    ref,
  ) {
    const autoId = useId();
    const selectId = id ?? autoId;

    const control = (
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          className={cn(
            CONTROL,
            'cursor-pointer appearance-none pr-10',
            error && INVALID,
            className,
          )}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-muted"
          aria-hidden
        />
      </div>
    );

    if (!label && !hint && !error) {
      return containerClassName ? (
        <div className={containerClassName}>{control}</div>
      ) : (
        control
      );
    }

    return (
      <Field
        label={label}
        required={required}
        hint={hint}
        error={error}
        htmlFor={selectId}
        className={containerClassName}
      >
        {control}
      </Field>
    );
  },
);

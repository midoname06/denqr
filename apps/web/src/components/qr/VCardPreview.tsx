'use client';

import { Building2, Globe, Linkedin, Mail, MapPin, Phone, Printer, Smartphone } from 'lucide-react';
import { BRAND_LOGOS } from '@/mock/brandLogos';
import { cn } from '@/utils/cn';
import { CARD_INK, CARD_MUTED, CardHeader, DEFAULT_CARD_COLOR } from './VCardTemplates';
import type { CardTemplate } from './VCardTemplates';
import { useT } from '@/i18n/Traduzioni';

const LOGHI = new Map(BRAND_LOGOS.map((b) => [b.id, b]));

/**
 * VCardPreview — la vera anteprima del biglietto da visita digitale, non
 * solo il QR che lo racchiude. Renderizzata dal vivo dai dati del form,
 * così l'utente vede esattamente cosa comparirà scansionando il QR, non
 * solo il pattern del codice.
 *
 * Il caricamento delle foto non esiste ancora (vedi `FileDrop`): senza
 * `photo` l'avatar resta l'iniziale puntata — onesto rispetto a quello che
 * il prodotto fa davvero oggi.
 */
export function VCardPreview({
  data,
  /** `telefono` incornicia la card in uno smartphone, come nel riferimento. */
  variante = 'nuda',
  /** Ritratto d'esempio: lo usa solo la galleria dei modelli. */
  photo,
  scala = 1,
  className,
}: {
  data: Record<string, unknown>;
  variante?: 'nuda' | 'telefono';
  photo?: string;
  scala?: number;
  className?: string;
}) {
  const tr = useT();
  const str = (key: string) => {
    const v = data[key];
    return typeof v === 'string' ? v.trim() : '';
  };
  const px = (n: number) => `${n * scala}px`;

  const firstName = str('firstName');
  const lastName = str('lastName');
  const fullName = [firstName, lastName].filter(Boolean).join(' ');
  const company = str('company');

  /* Righe di contatto con l'etichetta sopra al valore: a colpo d'occhio si
     capisce *che cosa* è quel numero, non solo che è un numero. */
  const righe = [
    { icon: Smartphone, label: 'Cellulare', value: str('mobile') },
    { icon: Phone, label: 'Telefono', value: str('phone') },
    { icon: Printer, label: 'Fax', value: str('fax') },
    { icon: Mail, label: 'Email', value: str('email') },
    { icon: Globe, label: 'Sito web', value: str('website') },
    {
      icon: MapPin,
      label: 'Indirizzo',
      value: [str('address'), str('city'), str('country')].filter(Boolean).join(', '),
    },
    { icon: Building2, label: 'Organizzazione', value: company },
  ].filter((r) => r.value);

  /* I social stanno nell'array `social` dello schema (`{label, url}`): è
     quello che il codificatore scrive davvero nelle righe X-SOCIALPROFILE,
     quindi è l'unica fonte che l'anteprima può leggere senza mentire. */
  const social = Array.isArray(data.social) ? (data.social as { label: string; url: string }[]) : [];
  const socials = social.filter((s) => s?.url?.trim());

  const isEmpty = !fullName && righe.length === 0 && socials.length === 0;

  const template = (str('cardTemplate') || 'classico') as CardTemplate;
  const color = str('cardColor') || DEFAULT_CARD_COLOR;
  const gradient = str('cardGradient');
  const font = str('cardFont') || 'Inter';

  const card = (
    <div
      className={cn(
        'w-full overflow-hidden bg-white',
        variante === 'telefono' ? 'h-full' : 'rounded-panel border border-line shadow-card',
      )}
      style={{ fontFamily: `${font}, Inter, sans-serif` }}
    >
      <CardHeader
        template={template}
        color={color}
        gradient={gradient}
        fullName={fullName}
        role={str('role')}
        company={company}
        description={str('note')}
        photo={photo}
        scala={scala}
      />

      <div style={{ padding: `${px(12)} ${px(14)} ${px(14)}` }}>
        {righe.length > 0 && (
          <ul style={{ display: 'grid', gap: px(7) }}>
            {righe.map(({ icon: Icona, label, value }) => (
              <li
                key={label}
                className="flex items-center"
                style={{
                  gap: px(8),
                  background: '#F4F5F2',
                  borderRadius: px(10),
                  padding: `${px(7)} ${px(9)}`,
                }}
              >
                <span
                  className="flex shrink-0 items-center justify-center rounded-pill bg-white"
                  style={{ width: px(20), height: px(20), color }}
                >
                  <Icona size={Math.max(7, 10 * scala)} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block" style={{ fontSize: px(7), color: CARD_MUTED, lineHeight: 1.3 }}>
                    {tr(label)}
                  </span>
                  <span
                    className="block truncate font-semibold"
                    style={{ fontSize: px(9.5), color: CARD_INK, lineHeight: 1.35 }}
                  >
                    {value}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}

        {socials.length > 0 && (
          <ul
            className="flex flex-wrap justify-center"
            style={{
              gap: px(6),
              marginTop: px(12),
              borderTop: '1px solid #EBECE8',
              paddingTop: px(12),
            }}
          >
            {socials.map((s) => {
              const logo = LOGHI.get(s.label);
              return (
                <li key={s.label} style={{ width: px(22), height: px(22) }}>
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- data URI
                    <img src={logo.src} alt="" aria-hidden className="size-full" style={{ borderRadius: px(5) }} />
                  ) : (
                    <span
                      aria-hidden
                      className="flex size-full items-center justify-center bg-[#0A66C2] text-white"
                      style={{ borderRadius: px(5) }}
                    >
                      <Linkedin size={Math.max(8, 12 * scala)} strokeWidth={2.2} />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {isEmpty && (
          <p className="text-center" style={{ fontSize: px(9), color: CARD_MUTED }}>
            {tr("Compila i campi per vedere qui la tua vCard.")}
          </p>
        )}
      </div>
    </div>
  );

  if (variante !== 'telefono') return <div className={className}>{card}</div>;

  return (
    <div className={cn('mx-auto w-full max-w-[248px]', className)}>
      {/* Scocca dello smartphone: la card va vista nel contesto in cui si
          apre davvero, cioè sul telefono di chi scansiona. */}
      <div className="rounded-[34px] bg-navy-900 p-2.5 shadow-pop">
        <div className="relative h-[460px] overflow-hidden rounded-[24px] bg-white">
          <span
            aria-hidden
            className="absolute top-2 left-1/2 z-10 h-1.5 w-14 -translate-x-1/2 rounded-pill bg-navy-900/25"
          />
          <div className="h-full overflow-y-auto">{card}</div>
        </div>
      </div>
    </div>
  );
}

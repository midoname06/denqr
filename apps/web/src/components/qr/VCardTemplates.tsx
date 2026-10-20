'use client';

import { Globe, Mail, Phone } from 'lucide-react';

/**
 * I cinque modelli della pagina-biglietto che si apre scansionando il QR
 * vCard dinamico (il plugin ha `hostedPage: true`).
 *
 * Sono layout veri, non immagini: la miniatura del selettore e l'anteprima
 * grande nel telefono usano lo stesso componente, quindi non possono
 * divergere. Cambia solo `scala`.
 */
export type CardTemplate = 'classico' | 'laterale' | 'tondo' | 'ritratto';

export { CARD_INK, CARD_MUTED, DEFAULT_CARD_COLOR, DEFAULT_CARD_GRADIENT } from './vcardColors';
import { CARD_INK, CARD_MUTED } from './vcardColors';
import { useT } from '@/i18n/Traduzioni';

export const CARD_TEMPLATES: { id: CardTemplate; label: string }[] = [
  { id: 'classico', label: 'Classico' },
  { id: 'laterale', label: 'Laterale' },
  { id: 'tondo', label: 'Tondo' },
  { id: 'ritratto', label: 'Ritratto' },
];

/** Le tre azioni rapide in cima al biglietto, uguali in tutti i modelli. */
const AZIONI = [
  { icon: Phone, label: 'Phone' },
  { icon: Mail, label: 'Email' },
  { icon: Globe, label: 'Website' },
] as const;

export interface TestataProps {
  template: CardTemplate;
  color: string;
  /** Secondo colore: se c'è, lo sfondo sfuma invece di essere piatto. */
  gradient?: string;
  fullName: string;
  role: string;
  company: string;
  /** Descrizione breve, sotto al nome. */
  description?: string;
  /** Ritratto: se manca, al suo posto restano le iniziali. */
  photo?: string;
  scala?: number;
}

/**
 * Testata del biglietto: foto, nome, ruolo, descrizione e i tre pulsanti
 * rapidi. È la parte che cambia davvero fra i modelli — dove sta la foto,
 * quanto colore c'è, dove cadono i pulsanti. Il corpo sotto (i contatti)
 * resta identico, così i cinque modelli sono varianti di una stessa card e
 * non cinque design scollegati.
 */
export function CardHeader({
  template,
  color,
  gradient,
  fullName,
  role,
  company,
  description,
  photo,
  scala = 1,
}: TestataProps) {
  const tr = useT();
  const px = (n: number) => `${n * scala}px`;
  /* `color` resta il colore *pieno* — serve ancora al testo dell'avatar e
     alle icone, dove una sfumatura non si applica. */
  const sfondo = gradient ? `linear-gradient(135deg, ${color}, ${gradient})` : color;

  /**
   * Segnaposto del ritratto: la sagoma di una persona.
   *
   * Sta al posto della foto finché non ce n'è una — mai il volto di un
   * altro. Prima c'erano le iniziali, che però somigliano a un dato già
   * inserito: la sagoma si legge subito come "qui va la tua foto".
   */
  const sagoma = (size: number) => (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      style={{ width: px(size * 0.66), height: px(size * 0.66), opacity: 0.38 }}
      fill={color}
    >
      <circle cx="12" cy="8.4" r="4.3" />
      <path d="M3.7 21.6c0-4.5 3.7-7.2 8.3-7.2s8.3 2.7 8.3 7.2z" />
    </svg>
  );

  /** Il ritratto tondo. Senza foto resta la sagoma, mai un volto altrui. */
  const tondo = (size: number, bordo = 0) => (
    <div
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-pill bg-white font-extrabold"
      style={{
        width: px(size),
        height: px(size),
        fontSize: px(size * 0.34),
        color,
        boxShadow: bordo ? `0 0 0 ${px(bordo)} rgba(255,255,255,.35)` : undefined,
      }}
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- sorgente locale nota
        <img src={photo} alt="" aria-hidden className="size-full object-cover" />
      ) : (
        sagoma(size)
      )}
    </div>
  );

  const nome = (su: 'colore' | 'bianco', center = true) => (
    <div style={{ textAlign: center ? 'center' : 'left' }}>
      <div
        className="font-extrabold"
        style={{ fontSize: px(15), color: su === 'colore' ? '#fff' : CARD_INK, lineHeight: 1.2, letterSpacing: '-0.01em' }}
      >
        {tr(fullName) || tr("Il tuo nome")}
      </div>
      <div
        style={{
          fontSize: px(9.5),
          marginTop: px(3),
          color: su === 'colore' ? 'rgba(255,255,255,.85)' : CARD_MUTED,
        }}
      >
        {[role, company].filter(Boolean).join(' · ') || tr("Ruolo · Azienda")}
      </div>
    </div>
  );

  const descrizione = (su: 'colore' | 'bianco') =>
    description ? (
      <div
        style={{
          fontSize: px(9),
          marginTop: px(7),
          textAlign: 'center',
          lineHeight: 1.45,
          color: su === 'colore' ? 'rgba(255,255,255,.8)' : CARD_MUTED,
        }}
      >
        {tr(description)}
      </div>
    ) : null;

  /**
   * I tre pulsanti rapidi, in tre vesti:
   *  - `barra`   : segmentata a tutta larghezza, attaccata alla testata
   *  - `riquadri`: tre quadrati affiancati
   *  - `pile`    : tre pillole impilate a tutta larghezza
   */
  const azioni = (
    forma: 'barra' | 'riquadri' | 'pile',
    veste: 'pieno' | 'bianco' | 'contorno',
  ) => {
    const fondo = veste === 'pieno' ? sfondo : veste === 'bianco' ? '#fff' : '#fff';
    const inchiostro = veste === 'pieno' ? '#fff' : color;
    const bordo = veste === 'contorno' ? `${px(1)} solid rgba(14,15,12,.10)` : undefined;

    if (forma === 'barra') {
      return (
        <div className="flex" style={{ background: sfondo }}>
          {AZIONI.map(({ icon: Icona, label }, i) => (
            <div
              key={label}
              className="flex flex-1 items-center justify-center"
              style={{
                gap: px(3),
                padding: `${px(6)} 0`,
                color: '#fff',
                fontSize: px(7.5),
                fontWeight: 700,
                borderLeft: i > 0 ? `${px(1)} solid rgba(255,255,255,.25)` : undefined,
              }}
            >
              <Icona size={Math.max(6, 8 * scala)} aria-hidden />
              {tr(label)}
            </div>
          ))}
        </div>
      );
    }

    if (forma === 'pile') {
      return (
        <div className="flex flex-col" style={{ gap: px(6), padding: `${px(10)} ${px(14)} 0` }}>
          {AZIONI.map(({ icon: Icona, label }) => (
            <div
              key={label}
              className="flex items-center justify-center rounded-pill"
              style={{
                gap: px(5),
                padding: `${px(7)} 0`,
                background: fondo,
                color: inchiostro,
                border: bordo,
                fontSize: px(8.5),
                fontWeight: 700,
              }}
            >
              <Icona size={Math.max(7, 9 * scala)} aria-hidden />
              {tr(label)}
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="flex justify-center" style={{ gap: px(7), padding: `${px(10)} ${px(14)} 0` }}>
        {AZIONI.map(({ icon: Icona, label }) => (
          <div
            key={label}
            className="flex flex-1 flex-col items-center justify-center rounded-input"
            style={{
              gap: px(3),
              padding: `${px(7)} 0`,
              background: fondo,
              color: inchiostro,
              border: bordo,
              fontSize: px(7.5),
              fontWeight: 700,
            }}
          >
            <Icona size={Math.max(8, 11 * scala)} aria-hidden />
            {tr(label)}
          </div>
        ))}
      </div>
    );
  };

  switch (template) {
    /* Nome in cima, poi il ritratto grande al centro su fondo curvo. */
    case 'laterale':
      return (
        <>
          <div className="relative" style={{ background: sfondo, paddingTop: px(14) }}>
            {nome('colore')}
            {/* La curva sta *sotto* al ritratto: dipinta dopo lo taglierebbe
                a metà (era il difetto). Il tondo la scavalca e resta intero. */}
            <div
              className="absolute inset-x-0 bottom-0 bg-white"
              style={{ height: px(30), borderTopLeftRadius: '50% 100%', borderTopRightRadius: '50% 100%' }}
            />
            <div
              className="relative flex justify-center"
              style={{ paddingTop: px(12), marginBottom: px(-14) }}
            >
              {tondo(64, 3)}
            </div>
          </div>
          <div style={{ padding: `${px(6)} ${px(14)} 0` }}>{descrizione('bianco')}</div>
          {azioni('riquadri', 'pieno')}
        </>
      );

    /* Tutto dentro un unico pannello colorato: ritratto grande e pulsanti. */
    case 'tondo':
      return (
        <div
          style={{
            background: sfondo,
            margin: `${px(10)} ${px(10)} 0`,
            borderRadius: px(18),
            padding: `${px(16)} ${px(12)} ${px(14)}`,
          }}
        >
          <div className="flex justify-center">{tondo(66, 3)}</div>
          <div style={{ paddingTop: px(10) }}>{nome('colore')}</div>
          {descrizione('colore')}
          {azioni('riquadri', 'bianco')}
        </div>
      );

    /* Ritratto a tutta larghezza con il bordo inferiore concavo. */
    case 'ritratto':
      return (
        <>
          <div className="relative overflow-hidden" style={{ height: px(132), background: sfondo }}>
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- sorgente locale nota
              <img src={photo} alt="" aria-hidden className="size-full object-cover object-top" />
            ) : (
              <div className="flex size-full items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden
                  style={{ width: px(56), height: px(56), opacity: 0.42 }}
                  fill="#FFFFFF"
                >
                  <circle cx="12" cy="8.4" r="4.3" />
                  <path d="M3.7 21.6c0-4.5 3.7-7.2 8.3-7.2s8.3 2.7 8.3 7.2z" />
                </svg>
              </div>
            )}
            <div
              className="absolute inset-x-0 bottom-0 bg-white"
              style={{ height: px(26), borderTopLeftRadius: '50% 100%', borderTopRightRadius: '50% 100%' }}
            />
          </div>
          <div style={{ padding: `${px(4)} ${px(14)} 0` }}>
            {nome('bianco')}
            {descrizione('bianco')}
          </div>
          {azioni('pile', 'pieno')}
        </>
      );

    /* Blocco colorato compatto e barra segmentata sotto. */
    case 'classico':
    default:
      return (
        <>
          <div
            className="flex flex-col items-center"
            style={{ background: sfondo, padding: `${px(14)} ${px(14)} ${px(12)}` }}
          >
            {tondo(46)}
            <div style={{ paddingTop: px(9) }}>{nome('colore')}</div>
          </div>
          {azioni('barra', 'pieno')}
          <div style={{ padding: `${px(9)} ${px(14)} 0` }}>{descrizione('bianco')}</div>
        </>
      );
  }
}

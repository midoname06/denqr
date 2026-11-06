'use client';

import { useState } from 'react';
import Link from '@/components/i18n/Link';
import { apriPreferenzeCookie } from '@/lib/consenso';
import { ArrowRight, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { Logo } from './Logo';
import { subscribeNewsletter } from '@/services/publicService';
import { friendlyError } from '@/lib/api';
import { cn } from '@/utils/cn';
import { SelettoreLingua } from '@/components/i18n/SelettoreLingua';
import { useT } from '@/i18n/Traduzioni';

const COLUMNS = [
  {
    title: 'Prodotto',
    links: [
      { label: 'Generatore QR', to: '/genera' },
      /* Il tipo "PDF" è ritirato (confluito in File), quindi nessuna griglia
         dei tipi porta a /genera/pdf: senza questo link Google la trovava
         solo nella sitemap e non la indicizzava in nessuna lingua. */
      { label: 'QR Code PDF', to: '/genera/pdf' },
      { label: 'DenQr Page', to: '/denqr-page' },
      { label: 'DenQr Form', to: '/denqr-form' },
      { label: 'DenQr Quiz', to: '/denqr-quiz' },
      { label: 'DenQr Vote', to: '/denqr-vote' },
      { label: 'DenQr IdeaLab', to: '/denqr-idealab' },
      { label: 'DenQr Lost', to: '/denqr-lost' },
      { label: 'Funzionalità', to: '/#builder' },
      { label: 'Prezzi', to: '/prezzi' },
      { label: 'API per sviluppatori', to: '/sviluppatori' },
    ],
  },
  {
    title: 'Risorse',
    links: [
      { label: 'Guide e FAQ', to: '/risorse' },
      { label: 'Lettore QR Code', to: '/lettore-qr-code' },
      { label: 'Esempi di QR Code', to: '/esempi-qr-code' },
      { label: 'Biglietto da visita digitale', to: '/biglietto-da-visita-digitale' },
      { label: 'Alternativa a QR Code Monkey', to: '/confronto/qr-code-monkey' },
    ],
  },
  {
    title: 'Azienda',
    links: [
      { label: 'Chi siamo', to: '/chi-siamo' },
      { label: 'Portfolio', to: '/portfolio' },
      { label: 'Contatti', to: '/contatti' },
    ],
  },
  {
    title: 'Supporto',
    links: [
      { label: 'Centro assistenza', to: '/contatti' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Termini di servizio', to: '/termini' },
      { label: 'Cookie Policy', to: '/privacy#cookie' },
      { label: 'Preferenze cookie', to: '#cookie-preferenze' },
    ],
  },
];

/* Profili ufficiali: il footer mostra solo quelli con un indirizzo vero
   (niente link che portano a `#`). */
/** Logo di X: lucide non lo ha, quindi il disegno ufficiale in SVG. */
function IconaX({ size = 15 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SOCIALS: { label: string; Icon: typeof Facebook | typeof IconaX; href: string }[] = [
  { label: 'Facebook', Icon: Facebook, href: 'https://www.facebook.com/profile.php?id=61595676565463' },
  { label: 'Instagram', Icon: Instagram, href: 'https://www.instagram.com/denqr_official/' },
  { label: 'LinkedIn', Icon: Linkedin, href: 'https://www.linkedin.com/company/denqr/' },
  { label: 'YouTube', Icon: Youtube, href: 'https://www.youtube.com/@denqr_official' },
  { label: 'X', Icon: IconaX, href: 'https://x.com/denqr_official' },
];

/** Footer navy dei mockup: brand + 4 colonne link + newsletter + copyright. */
export function Footer() {
  const tr = useT();
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [sent, setSent] = useState(false);
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  async function iscrivi(e: React.FormEvent) {
    e.preventDefault();
    setInvio(true);
    setErrore(null);
    try {
      await subscribeNewsletter(email, website);
      setSent(true);
      setEmail('');
    } catch (err) {
      setErrore(friendlyError(err, 'Iscrizione non riuscita. Riprova tra poco.'));
    } finally {
      setInvio(false);
    }
  }

  return (
    <footer className="bg-navy-800 text-white">
      <div className="container-site py-14">
        {/* Da 1280px: marchio · quattro colonne larghe quanto la voce più lunga ·
            newsletter. Tra 1024 e 1280 due righe, così nessun link va a capo. */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[1.2fr_repeat(4,max-content)_1.3fr] xl:gap-x-10">
          <div className="sm:col-span-2 xl:col-span-1">
            <Logo />
            <p className="mt-4 max-w-64 text-body leading-relaxed text-white/70">
              {tr("La soluzione completa per creare, personalizzare e monitorare i tuoi QR Code.")}
            </p>
            {SOCIALS.length > 0 && (
              <ul className="mt-6 flex gap-3">
                {SOCIALS.map(({ label, Icon, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      aria-label={tr(label)}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="flex size-11 items-center justify-center rounded-pill border border-white/25 text-white transition-colors hover:border-yellow-500 hover:text-yellow-500 lg:size-9"
                    >
                      <Icon size={15} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={tr(col.title)}>
              <h2 className="mb-4 text-body font-semibold text-white">
                {tr(col.title)}
              </h2>
              <ul className="lg:space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to === '#cookie-preferenze' ? (
                      <button
                        type="button"
                        onClick={apriPreferenzeCookie}
                        className="block py-2.5 text-left text-body text-pretty text-white/70 transition-colors hover:text-yellow-500 lg:py-0"
                      >
                        {tr(l.label)}
                      </button>
                    ) : (
                      <Link
                        href={l.to}
                        className="block py-2.5 text-body text-pretty text-white/70 transition-colors hover:text-yellow-500 lg:py-0"
                      >
                        {tr(l.label)}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="sm:col-span-2 xl:col-span-1">
            <h2 className="mb-2 text-body font-semibold">{tr("Newsletter")}</h2>
            <p className="mb-4 text-body text-white/70">
              {tr("Ricevi aggiornamenti e novità")}
            </p>
            <form onSubmit={iscrivi} className="flex">
              <label htmlFor="newsletter-email" className="sr-only">
                {tr("La tua email")}
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tr("La tua email")}
                className="h-11 min-w-0 flex-1 rounded-l-input bg-white px-3.5 text-body text-ink placeholder:text-ink-subtle focus:outline-none"
              />
              {/* Trappola per i bot: nascosta e fuori dal giro dei Tab. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
              />
              <button
                type="submit"
                disabled={invio}
                aria-label={tr("Iscriviti alla newsletter")}
                className={cn(
                  'flex h-11 w-12 items-center justify-center rounded-r-input bg-yellow-500 text-navy-900 transition-colors hover:bg-yellow-400',
                  invio && 'cursor-not-allowed opacity-60',
                )}
              >
                <ArrowRight size={18} strokeWidth={2.5} />
              </button>
            </form>
            <p
              role="status"
              className={cn(
                'mt-2 text-label transition-opacity',
                errore ? 'text-red-400' : 'text-green-500',
                sent || errore ? 'opacity-100' : 'opacity-0',
              )}
            >
              {tr(errore) ?? tr("Iscrizione registrata. Grazie!")}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <div className="container-site flex flex-col items-center gap-3 md:flex-row md:justify-between">
          <p className="text-center text-label text-white/60">
            © {new Date().getFullYear()}{' '}{tr("DenQr. Tutti i diritti riservati.")}
          </p>
          <SelettoreLingua />
        </div>
      </div>
    </footer>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { apriPreferenzeCookie } from '@/lib/consenso';
import { ArrowRight, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import { Logo } from './Logo';
import { subscribeNewsletter } from '@/services/publicService';
import { friendlyError } from '@/lib/api';
import { cn } from '@/utils/cn';

const COLUMNS = [
  {
    title: 'Prodotto',
    links: [
      { label: 'Generatore QR', to: '/genera' },
      { label: 'Funzionalità', to: '/#builder' },
      { label: 'Prezzi', to: '/prezzi' },
      { label: 'API per sviluppatori', to: '/sviluppatori' },
    ],
  },
  {
    title: 'Risorse',
    links: [
      { label: 'Blog', to: '/risorse' },
      { label: 'Guide', to: '/risorse' },
      { label: 'FAQ', to: '/risorse' },
      { label: "Casi d'uso", to: '/risorse' },
    ],
  },
  {
    title: 'Azienda',
    links: [
      { label: 'Chi siamo', to: '/chi-siamo' },
      { label: 'Lavora con noi', to: '/chi-siamo' },
      { label: 'Contatti', to: '/contatti' },
      { label: 'Press Kit', to: '/chi-siamo' },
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

const SOCIALS = [
  { label: 'Twitter', Icon: Twitter, href: '#' },
  { label: 'Facebook', Icon: Facebook, href: '#' },
  { label: 'Instagram', Icon: Instagram, href: '#' },
  { label: 'YouTube', Icon: Youtube, href: '#' },
];

/** Footer navy dei mockup: brand + 4 colonne link + newsletter + copyright. */
export function Footer() {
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
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(4,0.8fr)_1.3fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-64 text-[13px] leading-relaxed text-white/70">
              La soluzione completa per creare, personalizzare e monitorare i
              tuoi QR Code.
            </p>
            <ul className="mt-6 flex gap-3">
              {SOCIALS.slice(0, 3).map(({ label, Icon, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded-pill border border-white/25 text-white transition-colors hover:border-yellow-500 hover:text-yellow-500"
                  >
                    <Icon size={15} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="mb-4 text-[12px] font-bold tracking-[0.08em] uppercase">
                {col.title}
              </h2>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to === '#cookie-preferenze' ? (
                      <button
                        type="button"
                        onClick={apriPreferenzeCookie}
                        className="text-[13px] text-white/70 transition-colors hover:text-yellow-500"
                      >
                        {l.label}
                      </button>
                    ) : (
                      <Link
                        href={l.to}
                        className="text-[13px] text-white/70 transition-colors hover:text-yellow-500"
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="mb-2 text-[14px] font-bold">Newsletter</h2>
            <p className="mb-4 text-[13px] text-white/70">
              Ricevi aggiornamenti e novità
            </p>
            <form onSubmit={iscrivi} className="flex">
              <label htmlFor="newsletter-email" className="sr-only">
                La tua email
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="La tua email"
                className="h-11 min-w-0 flex-1 rounded-l-input bg-white px-3.5 text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none"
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
                aria-label="Iscriviti alla newsletter"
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
                'mt-2 text-[12px] transition-opacity',
                errore ? 'text-red-400' : 'text-green-500',
                sent || errore ? 'opacity-100' : 'opacity-0',
              )}
            >
              {errore ?? 'Iscrizione registrata. Grazie!'}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <p className="container-site text-center text-[12.5px] text-white/60">
          © {new Date().getFullYear()} DenQr. Tutti i diritti riservati.
        </p>
      </div>
    </footer>
  );
}

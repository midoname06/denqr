'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  BarChart3,
  Check,
  CreditCard,
  Globe,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/RadioCard';
import { Alert } from '@/components/ui/Alert';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { LogoMark } from '@/components/site/Logo';
import { QrPreview } from '@/components/qr/QrPreview';
import { register } from '@/services/authService';
import { conRitorno, paginaDiRitorno, percorsoSicuro } from '@/lib/ritorno';
import { DEFAULT_DESIGN } from '@/types/qr';

/*
  HIGGSFIELD_IMAGE: phone-point  →  /public/registrati/phone-point.webp
  prompt:
    Premium commercial SaaS advertising photography. A cheerful young woman,
    long wavy brown hair, wearing a cream knit sweater, smiling directly at
    camera, playfully pointing with the index finger of one hand toward a
    modern smartphone held up in portrait orientation in her other hand at
    chest height, phone tilted slightly toward camera. The smartphone screen
    is completely blank and switched off — clean matte dark charcoal glass,
    fully unobstructed, no interface, no icons, no content — ready for a UI
    overlay. Clean bright white studio background. Natural soft studio
    lighting, shallow depth of field, sharp focus on her face and the phone,
    realistic skin texture and accurate smartphone proportions, three-quarter
    crop from the hips up. Photorealistic, extremely detailed, premium
    product photography, crisp edges. No text, no letters, no words, no
    logos, no watermark, no on-screen interface, no QR code, no distorted
    fingers, no extra hands, no extra phones.  [4:5]
  post-produzione: sfondo rimosso (PNG con alpha), ritagliato al soggetto, webp.

  Il logo e il QR sulla schermata non sono nella foto: è HTML sovrapposto,
  agganciato al vetro con le quattro variabili `--screen-*` — stesso schema
  del telefono nell'hero della home (`HomeHero.tsx`). Rimisurale se
  rigeneri lo scatto.
*/
const PHONE_SRC = '/registrati/phone-point.webp';
const PHONE_W = 900;
const PHONE_H = 1263;
const SCREEN = {
  '--screen-x': '85.6%',
  '--screen-y': '45.65%',
  '--screen-w': '13.75%',
  '--screen-h': '22.7%',
  '--screen-tilt': '4.5deg',
} as React.CSSProperties;

const FEATURES = [
  {
    icon: Zap,
    title: 'Setup in pochi secondi',
    description: 'Crea il tuo primo QR Code subito dopo la registrazione.',
  },
  {
    icon: BarChart3,
    title: 'Funzionalità potenti',
    description: 'QR dinamici, statici e statistiche in tempo reale.',
  },
  {
    icon: ShieldCheck,
    title: 'Sicuro e affidabile',
    description: 'I tuoi dati sono trattati secondo il GDPR.',
  },
  {
    icon: Smartphone,
    title: 'Sempre con te',
    description: 'Accedi da qualsiasi dispositivo, ovunque tu sia.',
  },
];

const TRUST = [
  { icon: CreditCard, label: 'Nessuna carta di credito' },
  { icon: Zap, label: 'Attivazione immediata' },
  { icon: Globe, label: 'Accesso da ovunque' },
];

/**
 * Requisiti reali della password (`passwordPolicy.check` in
 * `apps/api/src/lib/auth.ts`): niente "carattere speciale" come nei mockup,
 * il server non lo richiede e una spunta verde su un requisito che poi
 * l'API non controlla sarebbe fuorviante.
 */
const PASSWORD_RULES: { label: string; test: (v: string) => boolean }[] = [
  { label: 'Almeno 8 caratteri', test: (v) => v.length >= 8 },
  { label: 'Una lettera minuscola', test: (v) => /[a-z]/.test(v) },
  { label: 'Una lettera maiuscola', test: (v) => /[A-Z]/.test(v) },
  { label: 'Un numero', test: (v) => /[0-9]/.test(v) },
];

/** Registrazione — l'autenticazione vera è in `authService` → `apps/api`. */
export function RegistratiPage() {
  const router = useRouter();
  const params = useSearchParams();
  // Dopo la registrazione si torna dove si era (es. il generatore), non in dashboard.
  const nextParam = percorsoSicuro(params.get('next'));
  const [dopo, setDopo] = useState<string | null>(nextParam);
  useEffect(() => {
    if (!nextParam) setDopo(paginaDiRitorno());
  }, [nextParam]);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <section className="relative overflow-hidden bg-surface">
      {/* Aloni di marca dietro il contenuto, come nell'hero della home. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-32 left-[6%] size-[480px] rounded-full bg-indigo-500/8 blur-3xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-40 right-[-8%] size-[460px] rounded-full bg-yellow-500/12 blur-3xl"
      />

      <div className="container-site relative grid items-start gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-16">
        {/* ------------------------------ colonna sinistra ------------------------------ */}
        <div>
          <Badge tone="yellow" uppercase>
            Crea il tuo account
          </Badge>

          <h1 className="mt-5 text-[32px] leading-[1.1] font-black tracking-[-0.02em] text-ink sm:text-[40px] lg:text-[46px]">
            Inizia oggi <span className="text-yellow-600">con DenQr</span>
          </h1>

          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-muted">
            Crea il tuo account gratuitamente e scopri un mondo di possibilità con i
            QR Code.
          </p>

          <ul className="mt-7 space-y-5">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex items-start gap-3.5">
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-input bg-yellow-100 text-yellow-600"
                  aria-hidden
                >
                  <f.icon size={18} strokeWidth={1.9} />
                </span>
                <span>
                  <span className="block text-[14px] font-bold text-ink">{f.title}</span>
                  <span className="block text-[13px] leading-snug text-ink-muted">
                    {f.description}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          {/* ------------------------------ foto + telefono ------------------------------ */}
          <div className="relative mx-auto mt-10 w-full max-w-[300px] lg:mx-0">
            <span
              aria-hidden
              className="pointer-events-none absolute -top-6 -left-2 z-10 hidden -rotate-6 flex-col gap-1 sm:flex"
            >
              <span className="font-caveat text-[22px] leading-none text-indigo-500">
                Piccoli codici,
                <br />
                grandi idee
              </span>
              <span className="mt-1.5 flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-5 w-1.5 rounded-pill bg-yellow-500" />
                ))}
              </span>
            </span>

            <div className="relative w-full" style={SCREEN}>
              <img
                src={PHONE_SRC}
                width={PHONE_W}
                height={PHONE_H}
                alt="Una donna sorride indicando uno smartphone con un QR Code DenQr sullo schermo"
                loading="lazy"
                decoding="async"
                className="block w-full"
              />

              {/* Logo + QR vero sullo schermo: HTML, non pixel — vedi il
                  commento sopra l'immagine. */}
              <div
                aria-hidden
                className="@container absolute flex flex-col items-center"
                style={{
                  left: 'var(--screen-x)',
                  top: 'var(--screen-y)',
                  width: 'var(--screen-w)',
                  height: 'var(--screen-h)',
                  transform: 'translate(-50%, -50%) rotate(var(--screen-tilt))',
                }}
              >
                <div className="flex items-center gap-[3cqw] pt-[7cqw]">
                  <LogoMark size={16} className="w-[11cqw]" />
                  <span className="text-[9cqw] leading-none font-extrabold tracking-[-0.01em] text-white">
                    Den<span className="text-yellow-500">Qr</span>
                  </span>
                </div>
                <div className="mt-[8cqw] w-[76%]">
                  <QrPreview
                    payload="https://denqr.com"
                    design={{ ...DEFAULT_DESIGN, frame: 'none' }}
                    size={140}
                    showBrackets={false}
                    className="w-full [&>div]:!w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------ form di registrazione ------------------------------ */}
        <Card padding="lg" className="shadow-pop lg:max-w-[440px] lg:justify-self-end">
          <h2 className="text-[21px] font-extrabold text-ink">Crea il tuo account</h2>
          <p className="mt-1.5 text-[13.5px] text-ink-muted">
            Unisciti a chi già usa DenQr per gestire i propri QR Code.
          </p>

          <div className="mt-6">
            <GoogleButton label="Continua con Google" next={dopo} />
          </div>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" aria-hidden />
            <span className="text-[12.5px] text-ink-muted">oppure</span>
            <span className="h-px flex-1 bg-line" aria-hidden />
          </div>

          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!accepted) {
                setError('Devi accettare i Termini di servizio per continuare.');
                return;
              }
              setLoading(true);
              setError(null);
              const res = await register(form);
              setLoading(false);
              if (res.ok) router.push(dopo ?? '/dashboard');
              else setError(res.message);
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nome"
                required
                placeholder="Mario"
                value={form.firstName}
                onChange={(e) => set('firstName')(e.target.value)}
              />
              <Input
                label="Cognome"
                required
                placeholder="Rossi"
                value={form.lastName}
                onChange={(e) => set('lastName')(e.target.value)}
              />
            </div>
            <Input
              label="Email"
              type="email"
              required
              autoComplete="email"
              placeholder="nome@esempio.it"
              value={form.email}
              onChange={(e) => set('email')(e.target.value)}
            />
            <div>
              <Input
                label="Password"
                type="password"
                required
                autoComplete="new-password"
                placeholder="Crea una password"
                value={form.password}
                onFocus={() => setPasswordFocused(true)}
                onChange={(e) => set('password')(e.target.value)}
              />
              {/* Solo dopo il primo focus: prima è un muro di spunte grigie
                  che non dice ancora niente su quello che hai scritto. */}
              {(passwordFocused || form.password.length > 0) && (
                <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
                  {PASSWORD_RULES.map((rule) => {
                    const ok = rule.test(form.password);
                    return (
                      <li
                        key={rule.label}
                        className={
                          'flex items-center gap-1.5 text-[12px] transition-colors ' +
                          (ok ? 'text-green-600' : 'text-ink-subtle')
                        }
                      >
                        <span
                          className={
                            'flex size-3.5 shrink-0 items-center justify-center rounded-pill ' +
                            (ok ? 'bg-green-100' : 'bg-canvas')
                          }
                          aria-hidden
                        >
                          {ok && <Check size={9} strokeWidth={3.5} />}
                        </span>
                        {rule.label}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <Checkbox
              checked={accepted}
              onChange={setAccepted}
              label={
                <>
                  Accetto i{' '}
                  <Link href="/termini" className="font-semibold text-indigo-500 hover:underline">
                    Termini di servizio
                  </Link>{' '}
                  e la{' '}
                  <Link href="/privacy" className="font-semibold text-indigo-500 hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </>
              }
            />

            {error && <Alert tone="error">{error}</Alert>}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              uppercase={false}
              loading={loading}
              className="text-[15px] font-bold"
              iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
            >
              Crea account
            </Button>
          </form>

          <p className="mt-6 text-center text-[13px] text-ink-muted">
            Hai già un account?{' '}
            <Link
              href={conRitorno('/login', dopo)}
              className="font-bold text-indigo-500 hover:underline"
            >
              Accedi
            </Link>
          </p>

          <ul className="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-5">
            {TRUST.map((t) => (
              <li key={t.label} className="flex flex-col items-center gap-1.5 text-center">
                <t.icon size={16} className="text-ink-subtle" strokeWidth={1.9} aria-hidden />
                <span className="text-[10.5px] leading-tight text-ink-muted">{t.label}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}

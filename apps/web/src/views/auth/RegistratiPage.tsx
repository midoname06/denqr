'use client';

import { segnalaConversione } from '@/lib/googleAds';
import { useEffect, useState } from 'react';
import Link from '@/components/i18n/Link';
import { useSearchParams } from 'next/navigation';
import { useRouterLingua } from '@/i18n/useRouterLingua';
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
import { LOGO_COLORI, LogoTessera } from '@/components/site/Logo';
import { QrPreview } from '@/components/qr/QrPreview';
import { register } from '@/services/authService';
import { conRitorno, paginaDiRitorno, percorsoSicuro } from '@/lib/ritorno';
import { DEFAULT_DESIGN } from '@/types/qr';
import { useLingua, useT } from '@/i18n/Traduzioni';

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
  '--screen-y': '45.4%',
  '--screen-w': '13.75%',
  '--screen-h': '21.9%',
  // Il telefono pende verso sinistra in alto: rotazione antioraria.
  '--screen-tilt': '-4.4deg',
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
  const tr = useT();
  const lingua = useLingua();
  const router = useRouterLingua();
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
  /* Consenso facoltativo alle email promozionali: mai spuntato di default. */
  const [novita, setNovita] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <section className="relative overflow-hidden bg-canvas-soft">
      {/* Aloni di marca dietro il contenuto, come nell'hero della home. */}

      <div className="container-site relative grid grid-cols-1 items-start gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-16">
        {/* ------------------------------ colonna sinistra ------------------------------ */}
        <div>
          <Badge tone="yellow" uppercase>
            {tr("Crea il tuo account")}
          </Badge>

          <h1 className="mt-5 text-display-page text-ink">
            {tr("Inizia oggi")}{' '}<span className="text-yellow-600">{tr("con DenQr")}</span>
          </h1>

          <p className="mt-4 max-w-md text-body-lg leading-relaxed text-ink-muted">
            {tr("Crea il tuo account gratuitamente e scopri un mondo di possibilità con i QR Code.")}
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
                  <span className="block text-body font-bold text-ink">{tr(f.title)}</span>
                  <span className="block text-body leading-snug text-ink-muted">
                    {tr(f.description)}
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
                {tr("Piccoli codici,")}
                <br />
                {tr("grandi idee")}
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
                alt={tr("Una donna sorride indicando uno smartphone con un QR Code DenQr sullo schermo")}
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
                <div className="flex items-center gap-[3cqw] pt-[11cqw]">
                  <LogoTessera size={16} className="h-auto w-[11cqw]" />
                  <span className="text-[9cqw] leading-none font-black tracking-[-0.035em] text-white">
                    {tr("Den")}<span style={{ color: LOGO_COLORI.tessera }}>{tr("Qr")}</span>
                  </span>
                </div>
                <div className="mt-[7cqw] w-[64%]">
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
          <h2 className="text-display-card text-ink">{tr("Crea il tuo account")}</h2>
          <p className="mt-1.5 text-body text-ink-muted">
            {tr("Unisciti a chi già usa DenQr per gestire i propri QR Code.")}
          </p>

          <div className="mt-6">
            <GoogleButton label={tr("Continua con Google")} next={dopo} newsletter={novita} />
          </div>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" aria-hidden />
            <span className="text-label text-ink-muted">{tr("oppure")}</span>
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
              const res = await register({ ...form, lingua, newsletter: novita });
              setLoading(false);
              if (res.ok) {
                segnalaConversione('registrazione');
                router.push(dopo ?? '/dashboard');
              }
              else setError(res.message);
            }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label={tr("Nome")}
                required
                placeholder={tr("Mario")}
                value={form.firstName}
                onChange={(e) => set('firstName')(e.target.value)}
              />
              <Input
                label={tr("Cognome")}
                required
                placeholder={tr("Rossi")}
                value={form.lastName}
                onChange={(e) => set('lastName')(e.target.value)}
              />
            </div>
            <Input
              label={tr("Email")}
              type="email"
              required
              autoComplete="email"
              placeholder={tr("nome@esempio.it")}
              value={form.email}
              onChange={(e) => set('email')(e.target.value)}
            />
            <div>
              <Input
                label={tr("Password")}
                type="password"
                required
                autoComplete="new-password"
                placeholder={tr("Crea una password")}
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
                          'flex items-center gap-1.5 text-label transition-colors ' +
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
                        {tr(rule.label)}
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
                  {tr("Accetto i")}{' '}
                  <Link href="/termini" className="font-semibold text-indigo-500 hover:underline">
                    {tr("Termini di servizio")}
                  </Link>{' '}
                  {tr("e la")}{' '}
                  <Link href="/privacy" className="font-semibold text-indigo-500 hover:underline">
                    {tr("Privacy Policy")}
                  </Link>
                  .
                </>
              }
            />

            <Checkbox
              checked={novita}
              onChange={setNovita}
              label={tr("Voglio ricevere via email novità e consigli su DenQr (facoltativo, puoi annullare quando vuoi).")}
            />

            {error && <Alert tone="error">{tr(error)}</Alert>}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              uppercase={false}
              loading={loading}
              className="text-body-lg font-bold"
              iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
            >
              {tr("Crea account")}
            </Button>
          </form>

          <p className="mt-6 text-center text-body text-ink-muted">
            {tr("Hai già un account?")}{' '}
            <Link
              href={conRitorno('/login', dopo)}
              className="font-bold text-indigo-500 hover:underline"
            >
              {tr("Accedi")}
            </Link>
          </p>

          <ul className="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-5">
            {TRUST.map((t) => (
              <li key={t.label} className="flex flex-col items-center gap-1.5 text-center">
                <t.icon size={16} className="text-ink-subtle" strokeWidth={1.9} aria-hidden />
                <span className="text-caption leading-tight text-ink-muted">{tr(t.label)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}

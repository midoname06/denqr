import { BadgeCheck, BarChart3, Palette } from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { QrPreview } from '@/components/qr/QrPreview';

const POINTS = [
  { icon: BarChart3, label: 'Statistiche in tempo reale su ogni scansione' },
  { icon: Palette, label: 'Personalizzazione completa di colori, logo e forma' },
  { icon: BadgeCheck, label: 'QR Code dinamici modificabili in ogni momento' },
];

/**
 * Layout login/registrazione. Riusa il DS: colonna navy con blob e QR,
 * colonna bianca con il form.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-navy-900 p-10 text-white lg:flex lg:flex-col">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-20 size-80 rounded-pill bg-red-500"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-pill bg-yellow-500"
        />

        <div className="relative">
          <Logo />
        </div>

        <div className="relative my-auto max-w-md">
          <h2 className="text-[34px] leading-tight font-black">
            Crea, personalizza e monitora
            <span className="block text-yellow-500">i tuoi QR Code.</span>
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-start gap-3">
                <span
                  className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-pill border border-yellow-500/50 text-yellow-500"
                  aria-hidden
                >
                  <Icon size={15} />
                </span>
                <span className="text-[14px] text-white/85">{label}</span>
              </li>
            ))}
          </ul>

          <div className="mt-10 w-fit rounded-panel bg-white p-4">
            <QrPreview payload="denqr-auth" size={132} showBrackets={false} />
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center bg-canvas px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo tone="light" />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

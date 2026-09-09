'use client';

import { ButtonLink } from '@/components/ui/Button';
import { QrPreview } from '@/components/qr/QrPreview';

/** 404 — usa il fondo navy e la CTA gialla del Design System. */
export function NotFoundPage() {
  return (
    <section className="relative overflow-hidden bg-navy-900 py-24 text-white">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-20 size-96 rounded-pill bg-red-500"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-32 left-10 size-72 rounded-pill bg-yellow-500"
      />

      <div className="container-site relative grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-[80px] leading-none font-black text-yellow-500">404</p>
          <h1 className="mt-4 text-[32px] leading-tight font-extrabold">
            Questa pagina non esiste
          </h1>
          <p className="mt-3 max-w-md text-[15px] text-white/75">
            Il link potrebbe essere scaduto o errato. Torna alla home oppure crea
            subito un nuovo QR Code.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/" variant="primary" size="lg">
              Torna alla home
            </ButtonLink>
            <ButtonLink to="/genera" variant="onDark" size="lg">
              Crea un QR Code
            </ButtonLink>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <div className="rounded-panel bg-white p-5">
            <QrPreview payload="404" size={180} />
          </div>
        </div>
      </div>
    </section>
  );
}

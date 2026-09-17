'use client';

import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';

/**
 * 404 — la spina staccata: il link non porta più da nessuna parte.
 * Illustrazione in due metà (spina a sinistra, presa a destra) così il
 * testo sta in mezzo e su mobile le due metà si accostano al titolo.
 */
export function NotFoundPage() {
  return (
    <section className="relative overflow-hidden bg-canvas">
      <div className="container-site relative py-16 md:py-24 lg:py-28">
        <div className="relative mx-auto flex max-w-[1100px] items-center justify-between gap-4">
          <Image
            src="/404/404-spina.png"
            alt=""
            width={520}
            height={370}
            priority
            className="pointer-events-none hidden w-[220px] shrink-0 select-none md:block lg:w-[300px] xl:w-[340px]"
          />

          <div className="mx-auto max-w-lg text-center">
            <p className="text-[96px] leading-none font-black tracking-[-0.03em] text-navy-900 md:text-[128px] lg:text-[150px]">
              404
            </p>
            <h1 className="mt-3 text-[28px] leading-tight font-extrabold tracking-[-0.01em] text-ink md:text-[36px]">
              Pagina non trovata
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[14.5px] leading-relaxed text-ink-muted">
              Il link che hai seguito non porta più da nessuna parte: potrebbe essere scaduto, cambiato o scritto male.
              Se era un QR Code dinamico, chi l’ha creato può aggiornarlo dalla dashboard senza ristamparlo.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink to="/" variant="primary" size="lg">
                Torna alla home
              </ButtonLink>
              <ButtonLink to="/genera" variant="outline" size="lg">
                Crea un QR Code
              </ButtonLink>
            </div>
          </div>

          <Image
            src="/404/404-presa.png"
            alt=""
            width={504}
            height={370}
            priority
            className="pointer-events-none hidden w-[220px] shrink-0 select-none md:block lg:w-[300px] xl:w-[340px]"
          />
        </div>

        {/* Su mobile le due metà stanno sotto al testo, una accanto all'altra. */}
        <div className="mt-10 flex items-center justify-center gap-6 md:hidden">
          <Image src="/404/404-spina.png" alt="" width={520} height={370} className="w-[150px] select-none" />
          <Image src="/404/404-presa.png" alt="" width={504} height={370} className="w-[150px] select-none" />
        </div>
      </div>
    </section>
  );
}

-- DenQr Page: nome della pagina per denqr.com/p/<nome>.
ALTER TABLE "qr_codes" ADD COLUMN "pageSlug" TEXT;

CREATE UNIQUE INDEX "qr_codes_pageSlug_key" ON "qr_codes"("pageSlug");

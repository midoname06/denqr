-- DenQr Form: risposte ai moduli.
CREATE TABLE "form_submissions" (
    "id" TEXT NOT NULL,
    "qrId" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "answers" JSONB NOT NULL,
    "source" TEXT,
    "country" TEXT,
    "countryName" TEXT,
    "deviceType" TEXT,
    "readAt" TIMESTAMP(3),

    CONSTRAINT "form_submissions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "form_submissions_qrId_createdAt_idx" ON "form_submissions"("qrId", "createdAt");
CREATE INDEX "form_submissions_orgId_createdAt_idx" ON "form_submissions"("orgId", "createdAt");

ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_qrId_fkey" FOREIGN KEY ("qrId") REFERENCES "qr_codes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Funzione di piano: DenQr Form solo con Starter e Pro (e i piani sopra).
-- `syncPlans` aggiunge solo le chiavi mancanti; qui si impostano i valori.
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_form}', 'false') WHERE "code" = 'free';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_form}', 'true') WHERE "code" <> 'free';

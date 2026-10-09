-- File caricati: scadenza per i piani con conservazione limitata (Free: 30 giorni).
ALTER TABLE "uploaded_files" ADD COLUMN "expiresAt" TIMESTAMP(3);
ALTER TABLE "uploaded_files" ADD COLUMN "expiryWarnedAt" TIMESTAMP(3);
CREATE INDEX "uploaded_files_expiresAt_idx" ON "uploaded_files"("expiresAt");

-- Nuovi limiti per singolo file: Free 5 MB, Starter 15 MB, Pro 60 MB.
-- Conservazione: Free 30 giorni, gli altri per sempre.
UPDATE "plans" SET "features" = jsonb_set(jsonb_set("features"::jsonb, '{file_upload_max_bytes}', '5242880'), '{file_retention_days}', '30') WHERE "code" = 'free';
UPDATE "plans" SET "features" = jsonb_set(jsonb_set("features"::jsonb, '{file_upload_max_bytes}', '15728640'), '{file_retention_days}', 'null') WHERE "code" = 'starter';
UPDATE "plans" SET "features" = jsonb_set(jsonb_set("features"::jsonb, '{file_upload_max_bytes}', '62914560'), '{file_retention_days}', 'null') WHERE "code" = 'pro';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{file_retention_days}', 'null') WHERE "code" NOT IN ('free', 'starter', 'pro');

-- Il tetto globale per file (Admin → Impostazioni) non deve bloccare i 60 MB del Pro.
UPDATE "platform_settings"
SET "value" = jsonb_set("value"::jsonb, '{limiti,uploadMaxMb}', '60')
WHERE "key" = 'impostazioni'
  AND "value"::jsonb ? 'limiti'
  AND COALESCE(("value"::jsonb -> 'limiti' ->> 'uploadMaxMb')::int, 0) < 60;

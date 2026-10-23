-- QR dinamici a tempo (24 ott 2026): sul piano Free un QR dinamico resta
-- attivo 6 mesi, poi diventa "scaduto" finché non si passa a Starter o Pro.
-- Per i QR già esistenti i 6 mesi partono dal primo giro del controllo, non
-- dalla data di creazione: nessuno smette di funzionare all'improvviso.
ALTER TABLE "qr_codes" ADD COLUMN "pianoScadeIl" TIMESTAMP(3);
ALTER TABLE "qr_codes" ADD COLUMN "pianoAvvisoIl" TIMESTAMP(3);
CREATE INDEX "qr_codes_pianoScadeIl_idx" ON "qr_codes"("pianoScadeIl");

-- `syncPlans` aggiunge solo le chiavi mancanti: i valori si impostano qui.
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{dynamic_qr_retention_days}', '180')
  WHERE "code" = 'free';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{dynamic_qr_retention_days}', 'null')
  WHERE "code" <> 'free';

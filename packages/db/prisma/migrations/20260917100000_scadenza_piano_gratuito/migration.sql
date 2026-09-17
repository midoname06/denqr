-- Scadenza degli account sul piano gratuito: data di eliminazione e data
-- dell'email di avviso. Gli account gratuiti già esistenti scadono 365 giorni
-- dopo la creazione; il job non elimina mai senza aver prima avvisato.
ALTER TABLE "subscriptions"
  ADD COLUMN "freeExpiresAt" TIMESTAMP(3),
  ADD COLUMN "freeWarningSentAt" TIMESTAMP(3);

CREATE INDEX "subscriptions_freeExpiresAt_idx" ON "subscriptions"("freeExpiresAt");

UPDATE "subscriptions" s
SET "freeExpiresAt" = s."createdAt" + INTERVAL '365 days'
FROM "plans" p
WHERE p."id" = s."planId" AND p."code" = 'free';

-- DenQr Form: email a ogni risposta e punteggio del quiz.
ALTER TABLE "form_submissions" ADD COLUMN "score" INTEGER;
ALTER TABLE "form_submissions" ADD COLUMN "scoreMax" INTEGER;
ALTER TABLE "form_submissions" ADD COLUMN "notifiedAt" TIMESTAMP(3);

-- Le risposte già arrivate non vanno notificate a posteriori.
UPDATE "form_submissions" SET "notifiedAt" = "createdAt";

CREATE INDEX "form_submissions_notifiedAt_idx" ON "form_submissions"("notifiedAt");

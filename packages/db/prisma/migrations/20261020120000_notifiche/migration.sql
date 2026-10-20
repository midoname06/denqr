-- Impostazioni → Notifiche: preferenze dell'utente e avviso "picco di scansioni" (uno al giorno per QR).
ALTER TABLE "users" ADD COLUMN "notificaPicchi" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "users" ADD COLUMN "notificaReport" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "users" ADD COLUMN "reportInviatoIl" TIMESTAMP(3);
ALTER TABLE "qr_codes" ADD COLUMN "avvisoPiccoIl" DATE;

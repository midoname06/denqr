-- Cestino: da ora i QR spostati nel cestino si eliminano per sempre dopo 30
-- giorni. Quelli che ci sono già ripartono da oggi, così nessuno perde un QR
-- senza aver avuto i 30 giorni pieni per accorgersene e ripristinarlo.
-- Restano esclusi quelli senza data (archiviati dalla moderazione dell'admin):
-- il job li ignora.
UPDATE "qr_codes" SET "archivedAt" = NOW() WHERE "status" = 'archived' AND "archivedAt" IS NOT NULL;

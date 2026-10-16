-- Starter: il prezzo mensile giusto è 5,99 € (quello attivo su Stripe dal 18 set 2026).
-- Il sito mostrava ancora 4,99 €. Si cambia solo se vale ancora 4,99, così non
-- sovrascrive un prezzo già corretto a mano dal pannello staff.
UPDATE "plans" SET "priceMonthly" = 599 WHERE "code" = 'starter' AND "priceMonthly" = 499;

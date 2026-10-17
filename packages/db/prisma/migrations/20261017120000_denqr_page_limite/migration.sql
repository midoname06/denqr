-- DenQr Page: tetto di pagine per piano. Free 0, Starter 5, Pro 10, gli altri illimitati.
-- `syncPlans` aggiunge solo le chiavi mancanti: i valori si impostano qui.
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_page_limit}', '0')    WHERE "code" = 'free';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_page_limit}', '5')    WHERE "code" = 'starter';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_page_limit}', '10')   WHERE "code" = 'pro';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_page_limit}', 'null') WHERE "code" NOT IN ('free', 'starter', 'pro');

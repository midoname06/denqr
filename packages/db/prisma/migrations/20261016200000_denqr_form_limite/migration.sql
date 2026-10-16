-- DenQr Form: quanti moduli (non archiviati) per piano. Starter 1, Pro 5,
-- Free 0 (si prova nell'editor ma non si pubblica), piani non in vendita illimitati.
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_form_limit}', '0')    WHERE "code" = 'free';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_form_limit}', '1')    WHERE "code" = 'starter';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_form_limit}', '5')    WHERE "code" = 'pro';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{denqr_form_limit}', 'null') WHERE "code" NOT IN ('free', 'starter', 'pro');

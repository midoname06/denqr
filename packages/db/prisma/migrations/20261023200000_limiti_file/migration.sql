-- Limiti dei file (23 ott 2026): Free al massimo 3 file da 5 MB (spazio 15 MB),
-- Starter file da 10 MB e Pro da 20 MB; sui piani a pagamento il numero di
-- file è libero e conta solo lo spazio totale. `syncPlans` aggiunge solo le
-- chiavi mancanti: i valori si impostano qui.
UPDATE "plans" SET "features" = jsonb_set(jsonb_set(jsonb_set("features"::jsonb,
  '{file_count_limit}', '3'), '{file_upload_max_bytes}', '5242880'), '{storage_bytes}', '15728640')
  WHERE "code" = 'free';
UPDATE "plans" SET "features" = jsonb_set(jsonb_set("features"::jsonb,
  '{file_count_limit}', 'null'), '{file_upload_max_bytes}', '10485760')
  WHERE "code" = 'starter';
UPDATE "plans" SET "features" = jsonb_set(jsonb_set("features"::jsonb,
  '{file_count_limit}', 'null'), '{file_upload_max_bytes}', '20971520')
  WHERE "code" = 'pro';
UPDATE "plans" SET "features" = jsonb_set("features"::jsonb, '{file_count_limit}', 'null')
  WHERE "code" NOT IN ('free', 'starter', 'pro');

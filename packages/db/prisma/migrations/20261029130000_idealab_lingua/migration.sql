-- DenQr IdeaLab: lingua in cui il partecipante ha visto la pagina (le sue
-- email partono in quella). Le idee già salvate restano senza: usano la
-- lingua del laboratorio.
ALTER TABLE "ideas" ADD COLUMN "lang" TEXT;

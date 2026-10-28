-- DenQr IdeaLab, seconda versione: contatti facoltativi, categorie, invio
-- anonimo, pubblicazione, voti ed email al partecipante. Solo aggiunte: le
-- idee già salvate restano come sono (nessun contatto, non anonime, non pubblicate).
ALTER TABLE "ideas" ADD COLUMN "email" TEXT;
ALTER TABLE "ideas" ADD COLUMN "phone" TEXT;
ALTER TABLE "ideas" ADD COLUMN "category" TEXT;
ALTER TABLE "ideas" ADD COLUMN "anonymous" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "ideas" ADD COLUMN "wantsUpdates" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "ideas" ADD COLUMN "published" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "ideas" ADD COLUMN "votesCount" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "idea_votes" (
    "id" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "qrId" TEXT NOT NULL,
    "voterKey" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "idea_votes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "idea_votes_ideaId_voterKey_key" ON "idea_votes"("ideaId", "voterKey");
CREATE INDEX "idea_votes_ideaId_ipHash_idx" ON "idea_votes"("ideaId", "ipHash");
ALTER TABLE "idea_votes" ADD CONSTRAINT "idea_votes_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "ideas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "idea_emails" (
    "id" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_coda',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),

    CONSTRAINT "idea_emails_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "idea_emails_ideaId_kind_key" ON "idea_emails"("ideaId", "kind");
CREATE INDEX "idea_emails_status_createdAt_idx" ON "idea_emails"("status", "createdAt");
ALTER TABLE "idea_emails" ADD CONSTRAINT "idea_emails_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "ideas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

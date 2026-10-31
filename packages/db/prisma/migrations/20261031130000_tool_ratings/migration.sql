-- Voti degli strumenti del sito (stelle). Solo una tabella nuova, nessun dato esistente toccato.
CREATE TABLE "tool_ratings" (
    "id" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "stars" INTEGER NOT NULL,
    "voterHash" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "lang" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tool_ratings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "tool_ratings_tool_voterHash_key" ON "tool_ratings"("tool", "voterHash");

CREATE INDEX "tool_ratings_tool_ipHash_createdAt_idx" ON "tool_ratings"("tool", "ipHash", "createdAt");

-- DenQr Vote: voti e codici di verifica. Solo tabelle nuove, nessun dato esistente toccato.
CREATE TABLE "vote_ballots" (
    "id" TEXT NOT NULL,
    "qrId" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "optionId" TEXT NOT NULL,
    "participantKey" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "uniqueKey" TEXT,
    "name" TEXT,
    "email" TEXT,
    "emailHash" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "lang" TEXT,

    CONSTRAINT "vote_ballots_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "vote_codes" (
    "id" TEXT NOT NULL,
    "qrId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "email" TEXT NOT NULL,
    "emailHash" TEXT NOT NULL,
    "codeHash" TEXT,
    "lang" TEXT,
    "status" TEXT NOT NULL DEFAULT 'in_coda',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "usedAt" TIMESTAMP(3),
    "ipHash" TEXT NOT NULL,

    CONSTRAINT "vote_codes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "vote_ballots_tokenHash_key" ON "vote_ballots"("tokenHash");

CREATE UNIQUE INDEX "vote_ballots_uniqueKey_key" ON "vote_ballots"("uniqueKey");

CREATE INDEX "vote_ballots_qrId_optionId_idx" ON "vote_ballots"("qrId", "optionId");

CREATE INDEX "vote_ballots_qrId_createdAt_idx" ON "vote_ballots"("qrId", "createdAt");

CREATE INDEX "vote_ballots_qrId_ipHash_idx" ON "vote_ballots"("qrId", "ipHash");

CREATE INDEX "vote_codes_qrId_emailHash_createdAt_idx" ON "vote_codes"("qrId", "emailHash", "createdAt");

CREATE INDEX "vote_codes_status_createdAt_idx" ON "vote_codes"("status", "createdAt");

ALTER TABLE "vote_ballots" ADD CONSTRAINT "vote_ballots_qrId_fkey" FOREIGN KEY ("qrId") REFERENCES "qr_codes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "vote_ballots" ADD CONSTRAINT "vote_ballots_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "vote_codes" ADD CONSTRAINT "vote_codes_qrId_fkey" FOREIGN KEY ("qrId") REFERENCES "qr_codes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

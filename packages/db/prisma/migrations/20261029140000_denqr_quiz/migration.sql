-- DenQr Quiz: tentativi dei partecipanti. Solo una tabella nuova, nessun dato esistente toccato.
CREATE TABLE "quiz_attempts" (
    "id" TEXT NOT NULL,
    "qrId" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "durationMs" INTEGER,
    "name" TEXT,
    "email" TEXT,
    "anonymous" BOOLEAN NOT NULL DEFAULT false,
    "showInLeaderboard" BOOLEAN NOT NULL DEFAULT false,
    "inLeaderboard" BOOLEAN NOT NULL DEFAULT false,
    "participantKey" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "score" INTEGER,
    "maxScore" INTEGER,
    "answers" JSONB,
    "lang" TEXT,

    CONSTRAINT "quiz_attempts_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "quiz_attempts_tokenHash_key" ON "quiz_attempts"("tokenHash");

CREATE INDEX "quiz_attempts_qrId_completedAt_idx" ON "quiz_attempts"("qrId", "completedAt");

CREATE INDEX "quiz_attempts_qrId_inLeaderboard_score_idx" ON "quiz_attempts"("qrId", "inLeaderboard", "score");

CREATE INDEX "quiz_attempts_qrId_participantKey_idx" ON "quiz_attempts"("qrId", "participantKey");

ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_qrId_fkey" FOREIGN KEY ("qrId") REFERENCES "qr_codes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;


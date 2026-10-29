-- DenQr Lost: messaggi di chi trova un oggetto. Solo una tabella nuova, nessun dato esistente toccato.
CREATE TABLE "lost_messages" (
    "id" TEXT NOT NULL,
    "qrId" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT,
    "email" TEXT,
    "message" TEXT NOT NULL,
    "lang" TEXT,
    "ipHash" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "notifyStatus" TEXT NOT NULL DEFAULT 'in_coda',
    "notifiedAt" TIMESTAMP(3),
    "replies" JSONB NOT NULL DEFAULT '[]',

    CONSTRAINT "lost_messages_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "lost_messages_qrId_createdAt_idx" ON "lost_messages"("qrId", "createdAt");

CREATE INDEX "lost_messages_notifyStatus_createdAt_idx" ON "lost_messages"("notifyStatus", "createdAt");

CREATE INDEX "lost_messages_createdAt_idx" ON "lost_messages"("createdAt");

ALTER TABLE "lost_messages" ADD CONSTRAINT "lost_messages_qrId_fkey" FOREIGN KEY ("qrId") REFERENCES "qr_codes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "lost_messages" ADD CONSTRAINT "lost_messages_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

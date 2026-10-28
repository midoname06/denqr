-- DenQr IdeaLab: idee ricevute dai laboratori.
CREATE TABLE "ideas" (
    "id" TEXT NOT NULL,
    "qrId" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'nuova',
    "source" TEXT,

    CONSTRAINT "ideas_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ideas_qrId_createdAt_idx" ON "ideas"("qrId", "createdAt");
CREATE INDEX "ideas_orgId_createdAt_idx" ON "ideas"("orgId", "createdAt");

ALTER TABLE "ideas" ADD CONSTRAINT "ideas_qrId_fkey" FOREIGN KEY ("qrId") REFERENCES "qr_codes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ideas" ADD CONSTRAINT "ideas_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

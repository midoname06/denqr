-- Impostazioni di piattaforma (manutenzione) e registro dei backup.
CREATE TABLE "platform_settings" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "platform_backups" (
    "id" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "tabelle" JSONB NOT NULL,
    "origine" TEXT NOT NULL DEFAULT 'manuale',
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "platform_backups_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "platform_backups_storageKey_key" ON "platform_backups"("storageKey");
CREATE INDEX "platform_backups_createdAt_idx" ON "platform_backups"("createdAt");

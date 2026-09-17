-- Fase 1 API + Webhook: webhook in uscita, log eventi, consegne.
CREATE TYPE "DeliveryStatus" AS ENUM ('pending', 'success', 'failed');

CREATE TABLE "webhooks" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "secret" TEXT NOT NULL,
    "events" TEXT[],
    "description" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "failures" INTEGER NOT NULL DEFAULT 0,
    "lastDeliveryAt" TIMESTAMP(3),
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "webhooks_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "webhooks_orgId_idx" ON "webhooks"("orgId");
ALTER TABLE "webhooks" ADD CONSTRAINT "webhooks_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "api_events" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "api_events_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "api_events_orgId_createdAt_idx" ON "api_events"("orgId", "createdAt");
CREATE INDEX "api_events_createdAt_idx" ON "api_events"("createdAt");
ALTER TABLE "api_events" ADD CONSTRAINT "api_events_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "webhook_deliveries" (
    "id" TEXT NOT NULL,
    "webhookId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "status" "DeliveryStatus" NOT NULL DEFAULT 'pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "responseCode" INTEGER,
    "error" TEXT,
    "deliveredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "webhook_deliveries_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "webhook_deliveries_status_nextAttemptAt_idx" ON "webhook_deliveries"("status", "nextAttemptAt");
CREATE INDEX "webhook_deliveries_webhookId_createdAt_idx" ON "webhook_deliveries"("webhookId", "createdAt");
ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "webhook_deliveries_webhookId_fkey" FOREIGN KEY ("webhookId") REFERENCES "webhooks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "webhook_deliveries_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "api_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Piani: API anche su Starter, quota mensile e webhook.
UPDATE "plans" SET "features" = "features" || '{"api": true, "api_rate_limit_per_min": 60, "api_requests_per_month": 500, "webhooks": true}'::jsonb WHERE "code" = 'starter';
UPDATE "plans" SET "features" = "features" || '{"api_requests_per_month": 3000, "webhooks": true}'::jsonb WHERE "code" = 'pro';
UPDATE "plans" SET "features" = "features" || '{"api_requests_per_month": null, "webhooks": true}'::jsonb WHERE "code" IN ('business', 'enterprise');
UPDATE "plans" SET "features" = "features" || '{"api_requests_per_month": 0, "webhooks": false}'::jsonb WHERE "code" = 'free';

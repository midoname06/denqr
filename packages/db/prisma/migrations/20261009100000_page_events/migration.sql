-- DenQr Page: visite e click sui pulsanti.
CREATE TABLE "page_events" (
    "id" TEXT NOT NULL,
    "qrId" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "ts" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "kind" TEXT NOT NULL,
    "source" TEXT,
    "blockId" TEXT,
    "blockLabel" TEXT,
    "blockKind" TEXT,
    "country" TEXT,
    "countryName" TEXT,
    "deviceType" TEXT,
    "os" TEXT,
    "visitorHash" TEXT,

    CONSTRAINT "page_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "page_events_qrId_kind_ts_idx" ON "page_events"("qrId", "kind", "ts");

ALTER TABLE "page_events" ADD CONSTRAINT "page_events_qrId_fkey" FOREIGN KEY ("qrId") REFERENCES "qr_codes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "page_events" ADD CONSTRAINT "page_events_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

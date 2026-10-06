-- Piano regalato dallo staff per un periodo, poi torna al Free.
ALTER TABLE "subscriptions" ADD COLUMN "giftEndsAt" TIMESTAMP(3);
ALTER TABLE "subscriptions" ADD COLUMN "giftedById" TEXT;
ALTER TABLE "subscriptions" ADD COLUMN "giftedByName" TEXT;
ALTER TABLE "subscriptions" ADD COLUMN "giftReminderSentAt" TIMESTAMP(3);

CREATE INDEX "subscriptions_giftEndsAt_idx" ON "subscriptions"("giftEndsAt");

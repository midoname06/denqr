-- Avviso "il tuo piano sta per scadere" (una settimana prima della fine di un abbonamento a pagamento).
ALTER TABLE "subscriptions" ADD COLUMN "expiryReminderFor" TIMESTAMP(3);
CREATE INDEX "subscriptions_currentPeriodEnd_idx" ON "subscriptions"("currentPeriodEnd");

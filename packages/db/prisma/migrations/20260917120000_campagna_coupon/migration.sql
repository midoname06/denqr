-- Campagna coupon per i piani gratuiti: data dell'ultima email inviata.
ALTER TABLE "subscriptions" ADD COLUMN "promoEmailSentAt" TIMESTAMP(3);

-- Autenticazione a due fattori (TOTP) per gli account.
ALTER TABLE "users"
  ADD COLUMN "totpSecret" TEXT,
  ADD COLUMN "totpEnabledAt" TIMESTAMP(3),
  ADD COLUMN "recoveryCodes" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TYPE "VerificationPurpose" ADD VALUE 'TOTP_LOGIN';

-- Ruoli staff, ticket di supporto, tentativi di login, eventi Stripe.
CREATE TYPE "StaffRole" AS ENUM ('super_admin', 'admin', 'support', 'editor');

ALTER TABLE "users" ADD COLUMN "staffRole" "StaffRole";
UPDATE "users" SET "staffRole" = 'super_admin' WHERE "isAdmin" = true;

CREATE TABLE "support_tickets" (
    "id" TEXT NOT NULL,
    "numero" SERIAL NOT NULL,
    "orgId" TEXT,
    "userId" TEXT,
    "email" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "oggetto" TEXT NOT NULL,
    "categoria" TEXT NOT NULL DEFAULT 'generale',
    "priorita" TEXT NOT NULL DEFAULT 'normale',
    "stato" TEXT NOT NULL DEFAULT 'aperto',
    "assegnatoA" TEXT,
    "origine" TEXT NOT NULL DEFAULT 'dashboard',
    "risoltoAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "support_tickets_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "support_tickets_numero_key" ON "support_tickets"("numero");
CREATE INDEX "support_tickets_stato_priorita_createdAt_idx" ON "support_tickets"("stato", "priorita", "createdAt");
CREATE INDEX "support_tickets_orgId_idx" ON "support_tickets"("orgId");
CREATE INDEX "support_tickets_email_idx" ON "support_tickets"("email");

ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_assegnatoA_fkey" FOREIGN KEY ("assegnatoA") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "support_messages" (
    "id" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "autoreId" TEXT,
    "daStaff" BOOLEAN NOT NULL DEFAULT false,
    "interno" BOOLEAN NOT NULL DEFAULT false,
    "testo" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "support_messages_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "support_messages_ticketId_createdAt_idx" ON "support_messages"("ticketId", "createdAt");

ALTER TABLE "support_messages" ADD CONSTRAINT "support_messages_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "support_messages" ADD CONSTRAINT "support_messages_autoreId_fkey" FOREIGN KEY ("autoreId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "login_attempts" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "userAgent" TEXT,
    "riuscito" BOOLEAN NOT NULL,
    "motivo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "login_attempts_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "login_attempts_createdAt_idx" ON "login_attempts"("createdAt");
CREATE INDEX "login_attempts_ip_createdAt_idx" ON "login_attempts"("ip", "createdAt");

CREATE TABLE "stripe_events" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "esito" TEXT NOT NULL,
    "errore" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stripe_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "stripe_events_createdAt_idx" ON "stripe_events"("createdAt");

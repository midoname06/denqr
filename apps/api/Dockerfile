# apps/api — Fastify, eseguito con tsx (nessuna fase di compilazione tsc: i
# pacchetti workspace @qrv/* esportano TypeScript sorgente, non dist/, e tsx
# li transpila all'avvio con esbuild — costo one-off, non per-richiesta).
#
# Build da eseguire dalla RADICE del monorepo (serve tutto il workspace):
#   docker build -f apps/api/Dockerfile -t qrv-api .
#
# Debian slim, non Alpine: i binary engine di Prisma cercano glibc di
# default, su musl (Alpine) servirebbe configurare binaryTargets a parte.
FROM node:20-slim AS base
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

# ---- deps: installa l'intero workspace (i pacchetti @qrv/* sono sorgente,
# quindi anche i loro workspace "vicini" servono al type-resolution di tsx) --
FROM base AS deps
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/redirect/package.json apps/redirect/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/core/package.json packages/core/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/cache/package.json packages/cache/package.json
COPY packages/config/package.json packages/config/package.json
RUN pnpm install --frozen-lockfile

# ---- runtime: codice sorgente + client Prisma generato ----------------------
FROM deps AS runtime
COPY packages ./packages
COPY apps/api ./apps/api
# prisma generate legge solo lo schema, non richiede una connessione reale:
# basta che DATABASE_URL sia definita (viene sovrascritta a runtime).
ENV DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder"
RUN pnpm --filter @qrv/db generate

ENV NODE_ENV=production
EXPOSE 4000
WORKDIR /app/apps/api
CMD ["npx", "tsx", "src/index.ts"]

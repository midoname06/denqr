# apps/redirect — stesso approccio di apps/api/Dockerfile (leggi i commenti
# lì): tsx a runtime, nessun tsc build, Debian slim per compatibilità Prisma.
#
# Build da eseguire dalla RADICE del monorepo:
#   docker build -f apps/redirect/Dockerfile -t qrv-redirect .
FROM node:20-slim AS base
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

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

FROM deps AS runtime
COPY packages ./packages
COPY apps/redirect ./apps/redirect
ENV DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder"
RUN pnpm --filter @qrv/db generate

ENV NODE_ENV=production
EXPOSE 4001
WORKDIR /app/apps/redirect
CMD ["npx", "tsx", "src/index.ts"]

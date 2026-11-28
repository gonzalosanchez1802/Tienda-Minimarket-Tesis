# =====================================================================
# DOCKERFILE BACKEND (NestJS)
# Arquitectura: Multi-stage build optimizada y segura
# =====================================================================

# ---------------------------------------------------------------------
# 1. Dependencias (Cache de npm ci)
# ---------------------------------------------------------------------
FROM node:20-bookworm-slim AS deps
WORKDIR /app

COPY package*.json ./
RUN npm ci

# ---------------------------------------------------------------------
# 2. Compilación (Build TypeScript a JavaScript)
# ---------------------------------------------------------------------
FROM node:20-bookworm-slim AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generar build de NestJS en /dist
RUN npm run build

# Conservar únicamente dependencias de producción
RUN npm prune --omit=dev

# ---------------------------------------------------------------------
# 3. Runner Final de Producción
# ---------------------------------------------------------------------
FROM node:20-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production

# Usuario sin privilegios incluido en la imagen oficial
USER node

# Copiar solo lo estrictamente necesario
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/dist ./dist
COPY --chown=node:node package*.json ./

EXPOSE 3000

# Healthcheck nativo usando fetch integrado en Node 20
HEALTHCHECK --interval=15s --timeout=5s --start-period=25s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/main"]

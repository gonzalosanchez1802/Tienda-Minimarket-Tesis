# =====================================================================
# DOCKERFILE FRONTEND (React 19 + Vite + Tailwind CSS)
# Arquitectura: Multi-stage build con Nginx Alpine
# =====================================================================

# ---------------------------------------------------------------------
# 1. Compilación de la aplicación Vite
# ---------------------------------------------------------------------
FROM node:20-bookworm-slim AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Argumento para la URL de la API (por defecto vacía para usar el proxy de Nginx)
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ---------------------------------------------------------------------
# 2. Servidor web de producción Nginx
# ---------------------------------------------------------------------
FROM nginx:alpine AS runner

# Reemplazar configuración por defecto de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar bundle compilado desde la etapa anterior
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

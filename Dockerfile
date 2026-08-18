# ══════════════════════════════════════════════════════════════════════════
#  KMH Hall of Fame — museum 3D (SPA statis Vite)
#
#  Build arg (opsional):
#    VITE_API_BASE_URL  default "/api"  → biarkan default bila memakai proxy
#                       nginx bawaan image ini; isi URL penuh bila API
#                       dipanggil langsung lintas domain (perlu CORS).
#    VITE_BASE_PATH     default "/"     → set "/hall-of-fame/" bila dideploy
#                       di subpath domain utama.
#
#  Env runtime:
#    API_PROXY_TARGET   tujuan proxy /api (default backend produksi KMH).
# ══════════════════════════════════════════════════════════════════════════

# ── Tahap 1: build aset statis ──
FROM node:22-alpine AS build
WORKDIR /app

# Manifest dulu agar layer dependensi ter-cache
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_BASE_URL=/api
ARG VITE_BASE_PATH=/
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_BASE_PATH=${VITE_BASE_PATH}

RUN npm run build

# ── Tahap 2: sajikan lewat nginx ──
FROM nginx:1.27-alpine

COPY --from=build /app/dist /usr/share/nginx/html
# Template diproses entrypoint nginx (envsubst) → /etc/nginx/conf.d/default.conf
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template

ENV API_PROXY_TARGET=https://kmh.leviathanbolu.my.id

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

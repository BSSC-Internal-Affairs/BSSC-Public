# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=24.12.0

#####################################
# Base image
#####################################
FROM node:${NODE_VERSION}-alpine AS base

ENV NEXT_TELEMETRY_DISABLED=1

WORKDIR /usr/src/app

#####################################
# Dependencies
#####################################
# Sengaja `npm ci` penuh (bukan --omit=dev): stage dev butuh devDependencies
# buat jalanin `next dev`, stage build butuh dia buat `next build`. Satu stage
# deps dipake berdua.
#
# COPY beneran, bukan --mount=type=bind, supaya node_modules hasil install ikut
# kebawa ke stage dev.
FROM base AS deps

COPY package.json package-lock.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci

#####################################
# Development
#####################################
# Jalan sebagai root (bukan user `node`) karena harus bisa nulis ke bind mount
# dan named volume dari compose — volume kosong dibikin punya root.
FROM deps AS dev

ENV NODE_ENV=development

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]

#####################################
# Builder
#####################################
FROM deps AS build

ENV NODE_ENV=production

# NEXT_PUBLIC_* ditanam ke bundle pas `next build`, jadi harus dikirim waktu build:
#   docker build --target prod --build-arg NEXT_PUBLIC_API_URL=https://api.contoh.com .
# Nilai dari ARG ngalahin .env.local (Next ngga nimpa env yang sudah ada), jadi
# .env.local yang isinya localhost ngga bocor ke image produksi.
# Kalau dikosongkan (backend belum ada), halaman publik tetap jalan dan login
# menampilkan "belum tersedia". Tidak ada lagi akun demo.
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

COPY . .

RUN npm run build

#############################
# Production
#############################
# Ditaro paling akhir biar `docker build` tanpa --target tetep ngasih image
# produksi.
FROM base AS prod

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

USER node

# Copy standalone output saja
COPY --from=build --chown=node:node /usr/src/app/.next/standalone ./

# Copy static assets
COPY --from=build --chown=node:node /usr/src/app/.next/static ./.next/static
COPY --from=build --chown=node:node /usr/src/app/public ./public

EXPOSE 3000

CMD ["node", "server.js"]

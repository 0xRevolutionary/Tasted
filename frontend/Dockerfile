# ---------- build ----------
FROM node:24-alpine AS build
WORKDIR /app

# Dependency layer: only re-runs when the lockfile changes.
COPY package.json package-lock.json ./
RUN npm ci

# Source layer: re-runs on application changes.
COPY index.html vite.config.ts tsconfig.json ./
COPY public ./public
COPY src ./src

# Vite inlines VITE_* at build time. Empty = same origin (correct behind root nginx).
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

# ---------- runtime ----------
FROM nginx:stable-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

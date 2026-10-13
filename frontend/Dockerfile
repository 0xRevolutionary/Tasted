# syntax=docker/dockerfile:1

# ---- build stage -------------------------------------------------------------
FROM node:24-alpine AS build

WORKDIR /app

# Dependencies first so the layer is reused while only source changes.
COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.ts tsconfig.json ./
COPY public ./public
COPY src ./src

# VITE_* values are inlined at build time, so they are supplied here rather than
# at runtime. The platform edge serves the SPA and proxies /api/*, so an empty
# base URL (same origin) is the production default.
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

# ---- runtime stage -----------------------------------------------------------
FROM nginx:alpine AS runtime

# Configuration and static assets only: no Node, no Vite, no node_modules.
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:3000/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]

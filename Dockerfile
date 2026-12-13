FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
COPY vendor ./vendor
RUN npm ci

COPY . .

ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_BASE_PATH=/
ARG VITE_MEDIA_COLLECTIONS=true
ARG VITE_FILE_OPERATIONS=false
ENV VITE_FILE_OPERATIONS=${VITE_FILE_OPERATIONS}
ENV VITE_SUPABASE_URL=${VITE_SUPABASE_URL}
ENV VITE_SUPABASE_ANON_KEY=${VITE_SUPABASE_ANON_KEY}
ENV VITE_BASE_PATH=${VITE_BASE_PATH}
ENV VITE_MEDIA_COLLECTIONS=${VITE_MEDIA_COLLECTIONS}

RUN npm run typecheck && npm run build

FROM caddy:2-alpine

COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
COPY docker/start-web.sh /usr/local/bin/start-web
RUN chmod 755 /usr/local/bin/start-web
CMD ["/usr/local/bin/start-web"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1

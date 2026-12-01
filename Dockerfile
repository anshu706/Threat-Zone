# syntax=docker/dockerfile:1

FROM node:24-alpine AS builder

WORKDIR /app

ARG VITE_APP_VERSION=1.0.0
ARG VITE_BUILD_SHA=docker
ARG VITE_APP_ENV=production

ENV VITE_APP_VERSION=${VITE_APP_VERSION} \
    VITE_BUILD_SHA=${VITE_BUILD_SHA} \
    VITE_APP_ENV=${VITE_APP_ENV}

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runtime

LABEL org.opencontainers.image.title="Threat Zone Enterprise" \
      org.opencontainers.image.description="Real-time VCE & BLEVE industrial process safety consequence modeling engine" \
      org.opencontainers.image.licenses="MIT"

COPY nginx/nginx.conf /etc/nginx/nginx.conf
COPY nginx/security-headers.snippet /etc/nginx/conf.d/security-headers.snippet
COPY --from=builder /app/dist /usr/share/nginx/html

RUN chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/log/nginx /etc/nginx/conf.d \
 && chmod -R 755 /usr/share/nginx/html

EXPOSE 8080

USER nginx

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]

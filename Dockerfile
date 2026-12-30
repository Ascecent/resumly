# syntax=docker/dockerfile:1.7

# -----------------------------------------------------------------------------
# Stage 1: PHP production dependencies (no dev tools or Composer in final image)
# -----------------------------------------------------------------------------
FROM php:8.4-cli-alpine AS vendor

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

COPY composer.json composer.lock ./

RUN composer install \
    --no-dev \
    --no-interaction \
    --no-progress \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

# -----------------------------------------------------------------------------
# Stage 2: Frontend Vite build & self-hosted CV fonts (glibc for native binaries)
# -----------------------------------------------------------------------------
FROM node:22-slim AS assets

WORKDIR /build

COPY package.json package-lock.json ./
RUN npm ci

COPY vite.config.ts tsconfig.json ./
COPY resources ./resources

RUN npm run build

# -----------------------------------------------------------------------------
# Stage 3: Lean production runtime (FrankenPHP + PHP 8.4 + Headless Chromium)
# -----------------------------------------------------------------------------
FROM dunglas/frankenphp:1-php8.4-alpine AS runtime

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    PORT=8080 \
    CHROME_BINARY=/usr/bin/chromium-browser \
    SERVER_NAME=:8080

# Install required PHP extensions (build deps are cleaned automatically)
RUN install-php-extensions \
    pdo_pgsql \
    intl \
    opcache \
    pcntl \
    gd \
    zip

# Minimal headless Chromium runtime for ResumePdfService PDF export
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    && rm -rf /var/cache/apk/*

WORKDIR /app

COPY docker/php.ini /usr/local/etc/php/conf.d/99-resumly.ini
COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Copy application source
COPY artisan composer.json composer.lock ./
COPY app ./app
COPY bootstrap ./bootstrap
COPY config ./config
COPY database ./database
COPY public ./public
COPY resources/views ./resources/views
COPY routes ./routes

# Copy built artifacts from earlier stages
COPY --from=vendor /app/vendor ./vendor
COPY --from=assets /build/public/build ./public/build

# Ensure writable runtime directories and run package discovery
RUN rm -f bootstrap/cache/*.php \
    && mkdir -p \
        storage/app/public \
        storage/app/private/pdf-tmp \
        storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache \
    && php artisan package:discover --ansi \
    && chmod -R ug+rwx storage bootstrap/cache

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD wget -q -O /dev/null "http://127.0.0.1:${PORT:-8080}/up" || exit 1

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

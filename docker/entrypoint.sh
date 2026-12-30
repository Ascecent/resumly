#!/bin/sh
set -e

mkdir -p \
    /app/storage/app/public \
    /app/storage/app/private/pdf-tmp \
    /app/storage/framework/cache/data \
    /app/storage/framework/sessions \
    /app/storage/framework/views \
    /app/storage/logs \
    /app/bootstrap/cache

if [ ! -L /app/public/storage ]; then
    php artisan storage:link --no-interaction || true
fi

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
    php artisan migrate --force --no-interaction
fi

php artisan config:cache --no-interaction
php artisan route:cache --no-interaction
php artisan view:cache --no-interaction
php artisan event:cache --no-interaction

exec frankenphp run --config /etc/caddy/Caddyfile --adapter caddyfile

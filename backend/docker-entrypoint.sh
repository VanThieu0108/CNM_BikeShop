#!/bin/sh
set -eu

# APP_KEY is generated once into the bind-mounted backend/.env so the web and
# queue containers share the same encryption key in local development.
if [ -f .env ]; then
    APP_KEY_FROM_FILE="$(sed -n 's/^APP_KEY=//p' .env | head -n 1)"
    if [ -z "${APP_KEY_FROM_FILE:-}" ]; then
        APP_KEY_FROM_FILE="$(php -r 'echo "base64:".base64_encode(random_bytes(32));')"
        if grep -q '^APP_KEY=' .env; then
            sed -i "s|^APP_KEY=.*|APP_KEY=${APP_KEY_FROM_FILE}|" .env
        else
            printf '\nAPP_KEY=%s\n' "$APP_KEY_FROM_FILE" >> .env
        fi
    fi
    export APP_KEY="$APP_KEY_FROM_FILE"
fi

composer install --no-interaction --prefer-dist

# Storage nằm trong backend bind mount, giữ nguyên ảnh sau khi container khởi động lại.
php artisan storage:link --force

exec "$@"

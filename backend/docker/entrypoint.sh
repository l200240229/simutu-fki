#!/usr/bin/env sh
set -eu

cd /var/www/html

# Ensure writable storage and bootstrap directories exist
mkdir -p \
    storage/app/public \
    storage/app/generated_reports \
    storage/app/simkintt_uploads \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache

# Ensure an .env file exists for Laravel tools when platform injects env vars directly
if [ ! -f .env ]; then
    cp .env.example .env
fi

# Generate runtime APP_KEY if platform did not set one yet
if [ -z "${APP_KEY:-}" ]; then
    export APP_KEY="base64:$(php -r 'echo base64_encode(random_bytes(32));')"
fi

# Default to SQLite inside storage/app so a single volume mount on /var/www/html/storage persists everything
DB_CONN="${DB_CONNECTION:-sqlite}"
export DB_CONNECTION="$DB_CONN"

if [ "$DB_CONN" = "sqlite" ]; then
    DB_PATH="${DB_DATABASE:-/var/www/html/storage/app/database.sqlite}"
    export DB_DATABASE="$DB_PATH"
    mkdir -p "$(dirname "$DB_PATH")"

    NEED_SEED=0
    if [ ! -s "$DB_PATH" ]; then
        touch "$DB_PATH"
        NEED_SEED=1
    fi

    php artisan migrate --force
    if [ "$NEED_SEED" -eq 1 ]; then
        php artisan db:seed --force || true
    fi
else
    php artisan migrate --force
    USER_COUNT="$(php -r 'require "vendor/autoload.php"; $a = require "bootstrap/app.php"; $a->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); echo App\Models\User::count();' 2>/dev/null || echo 1)"
    if [ "$USER_COUNT" = "0" ]; then
        php artisan db:seed --force || true
    fi
fi

php artisan storage:link || true
php artisan config:clear || true

if [ -z "${PORT:-}" ]; then
    if [ -n "${SPACE_ID:-}" ]; then
        PORT="7860"
    else
        PORT="8000"
    fi
fi
export PHP_CLI_SERVER_WORKERS="${PHP_CLI_SERVER_WORKERS:-4}"
echo "Starting SIMUTU FKI Backend on 0.0.0.0:${PORT}..."
exec php artisan serve --host=0.0.0.0 --port="${PORT}" --no-reload

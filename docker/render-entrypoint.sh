#!/bin/sh
set -eu

# Supabase provides PostgreSQL connection URLs. Prefer the URL's driver so an
# old DB_CONNECTION=mysql setting in the hosting dashboard cannot select PDO MySQL.
case "${DB_URL:-}" in
    postgres://*|postgresql://*) export DB_CONNECTION=pgsql ;;
esac

PORT="${PORT:-10000}"
sed -ri "s/^Listen 80$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

php artisan migrate --force

exec apache2-foreground

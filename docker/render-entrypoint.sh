#!/bin/sh
set -eu

export DB_CONNECTION="${DB_CONNECTION:-mysql}"
export SESSION_DRIVER="${SESSION_DRIVER:-file}"
export SESSION_ENCRYPT="${SESSION_ENCRYPT:-true}"
export SESSION_SECURE_COOKIE="${SESSION_SECURE_COOKIE:-true}"

PORT="${PORT:-10000}"

sed -ri "s/^Listen 80$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

php artisan migrate --force

exec apache2-foreground

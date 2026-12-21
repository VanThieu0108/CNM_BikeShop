FROM php:8.4-cli

RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip libzip-dev libicu-dev libonig-dev libsqlite3-dev default-mysql-client \
    && docker-php-ext-install pdo_mysql pdo_sqlite intl zip \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
WORKDIR /var/www/html
COPY docker-entrypoint.sh /usr/local/bin/bike-shop-entrypoint
RUN chmod +x /usr/local/bin/bike-shop-entrypoint

ENTRYPOINT ["/usr/local/bin/bike-shop-entrypoint"]
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]

FROM php:8.2-cli-bookworm

WORKDIR /var/www/html

# Install system dependencies, PHP extensions, Python runtime, and Tesseract OCR (for PDF extraction on Linux)
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    unzip \
    curl \
    libsqlite3-dev \
    libpq-dev \
    libzip-dev \
    libxml2-dev \
    libonig-dev \
    libicu-dev \
    python3 \
    python3-pip \
    python3-venv \
    tesseract-ocr \
    tesseract-ocr-ind \
    tesseract-ocr-eng \
    && docker-php-ext-install -j"$(nproc)" \
    pdo_sqlite \
    pdo_mysql \
    pdo_pgsql \
    mbstring \
    xml \
    zip \
    bcmath \
    intl \
    pcntl \
    && rm -rf /var/lib/apt/lists/*

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Install Python dependencies inside a clean virtual environment
COPY requirements.txt /tmp/requirements.txt
RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --no-cache-dir --upgrade pip \
    && /opt/venv/bin/pip install --no-cache-dir -r /tmp/requirements.txt \
    && rm -f /tmp/requirements.txt
ENV PATH="/opt/venv/bin:${PATH}"

# Install PHP dependencies first to maximize Docker layer caching
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-scripts

# Copy Laravel application source
COPY . .
RUN composer dump-autoload --optimize --no-dev \
    && ([ -f .env ] || cp .env.example .env) \
    && mkdir -p storage/app/public storage/app/generated_reports storage/app/simkintt_uploads \
        storage/framework/cache storage/framework/sessions storage/framework/views \
        storage/logs bootstrap/cache public \
    && chmod -R a+rwX storage bootstrap/cache \
    && chmod a+rwX public

# Configure PHP upload/execution limits & executable entrypoint (strip CRLF if built from Windows)
COPY docker/php.ini /usr/local/etc/php/conf.d/99-fki.ini
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh \
    && chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 8000 7860

CMD ["/usr/local/bin/entrypoint.sh"]

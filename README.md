# Voicia Site — как запустить проект

Ниже — максимально простой и надёжный способ поднять проект локально без БД, на Windows и macOS. Есть два варианта: через Docker (рекомендуется для Windows) и нативно (Ruby).

## Быстрый старт (Docker, Windows/macOS/Linux)

Требуется установленный Docker Desktop.

1) Собрать образ:
```bash
docker build -t voicia-site .
```

2) Запустить без БД (dev-режим, чтобы не требовался master key):
```bash
docker run --rm -p 3000:3000 \
  -e RAILS_ENV=development \
  -e SKIP_DB=1 \
  voicia-site
```

3) Открыть в браузере:
```
http://localhost:3000
```

Производственный режим (опционально), если нужен прод-режим без БД:
```bash
docker run --rm -p 3000:3000 \
  -e RAILS_ENV=production \
  -e RAILS_MASTER_KEY=ВАШ_MASTER_KEY \
  -e RAILS_SERVE_STATIC_FILES=1 \
  -e RAILS_LOG_TO_STDOUT=1 \
  -e SKIP_DB=1 \
  voicia-site
```

Примечание: `SKIP_DB=1` добавлен в `bin/docker-entrypoint`, чтобы не вызывать `db:prepare`.

## Нативный запуск (macOS)

Предпочтительно для разработчиков на macOS. Нужен Ruby 3.4.x.

1) Установить инструменты:
```bash
brew install rbenv
rbenv install 3.4.5
rbenv local 3.4.5
gem install bundler
```

2) Установить зависимости и запустить сервер:
```bash
bundle install
bin/rails server
```

3) Открыть приложение:
```
http://localhost:3000
```

Заметки:
- Проект собран на Rails 7.2 (importmap). ActiveRecord отключён, поэтому БД не требуется для запуска.
- Если потребуется production-режим нативно, задайте переменные окружения: `RAILS_ENV=production`, `RAILS_SERVE_STATIC_FILES=1`, `RAILS_LOG_TO_STDOUT=1`, и при необходимости `RAILS_MASTER_KEY`.

## Нативный запуск (Windows)

Рекомендуется использовать Docker (см. «Быстрый старт»). Если нужен нативный запуск — используйте WSL2 (Ubuntu) или RubyInstaller.

Вариант A — WSL2 (рекомендуется):
```bash
# внутри WSL (Ubuntu)
sudo apt update && sudo apt install -y curl build-essential git
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# установить rbenv и Ruby 3.4.5
git clone https://github.com/rbenv/rbenv.git ~/.rbenv
echo 'export PATH="$HOME/.rbenv/bin:$PATH"' >> ~/.bashrc
echo 'eval "$(rbenv init - bash)"' >> ~/.bashrc
exec $SHELL
git clone https://github.com/rbenv/ruby-build.git ~/.rbenv/plugins/ruby-build
rbenv install 3.4.5
rbenv local 3.4.5
gem install bundler

# в каталоге проекта
bundle install
bin/rails server -b 0.0.0.0
```
Открыть: `http://localhost:3000` (порт пробрасывается из WSL).

Вариант B — RubyInstaller (чистая Windows, не рекомендуется из-за сборок нативных расширений):
1) Установите Ruby+DevKit 3.4.x с `ridk install`.
2) В PowerShell:
```powershell
gem install bundler
bundle install --no-deployment
bin/rails server
```
Если возникнут ошибки со сборкой нативных расширений (sqlite3 и т.п.), используйте Docker или WSL2.

## Переменные окружения
- `SKIP_DB=1` — пропустить подготовку БД при старте контейнера.
- `RAILS_ENV` — `development` (по умолчанию для локальной разработки) или `production`.
- `RAILS_MASTER_KEY` — требуется в production, если используются credentials.
- `RAILS_SERVE_STATIC_FILES=1` — включить отдачу статики Rails в production.
- `RAILS_LOG_TO_STDOUT=1` — логировать в stdout (удобно для контейнеров).

## Структура фронтенда/стилей
- Глобальные переменные и базовые стили: `app/assets/stylesheets/globals.css`.
- Утилитарные классы: `app/assets/stylesheets/utilities.css`.
- Тематические/компонентные стили: `app/assets/stylesheets/theme.css`, `app/assets/stylesheets/landing.css`.
- Подключение через манифест `app/assets/stylesheets/application.css`.

## Частые проблемы
- Порт 3000 занят — остановите процесс, либо используйте другой порт: `-p 8080:3000` и открывайте `http://localhost:8080`.
- Ошибка master key в production — добавьте `RAILS_MASTER_KEY` или запустите в `RAILS_ENV=development`.
- Ошибки сборки gems в Windows — используйте Docker/WSL2.

## Деплой на Vercel (Docker)
1) Включите «Use Dockerfile» в настройках проекта.
2) Переменные окружения: как минимум `SKIP_DB=1`, `RAILS_ENV=production`, при необходимости `RAILS_MASTER_KEY`, `RAILS_SERVE_STATIC_FILES=1`, `RAILS_LOG_TO_STDOUT=1`.
3) Нажмите Deploy.

Готово. Если нужна автоматизация миграций БД или подключение внешнего Postgres — добавьте `DATABASE_URL` и уберите `SKIP_DB`.

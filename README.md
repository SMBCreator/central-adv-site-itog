# Central ADV

Next.js 16 (App Router) + TypeScript + Payload CMS 3 (PostgreSQL). Блог и кейсы редактируются в админке `/admin`, API Payload доступен по `/api`.

## Переменные окружения

Скопируйте `.env.example` в `.env.local` (локально) или задайте переменные в окружении сервера:

| Переменная | Назначение |
| --- | --- |
| `DATABASE_URL` | PostgreSQL: чат поддержки (схема `public`) и Payload CMS (схема `payload`) |
| `PAYLOAD_SECRET` | секрет Payload, длинная случайная строка (`openssl rand -base64 32`) |
| `MEDIA_DIR` | папка для загруженных изображений, по умолчанию `./media` |
| `NEXT_PUBLIC_SITE_URL` | адрес сайта без слэша на конце: canonical, Open Graph, sitemap, источник запросов к админке |
| `PAYLOAD_CSRF_ORIGINS` | необязательно: дополнительные адреса для входа в админку, через запятую |
| `VK_ACCESS_TOKEN` | ключ доступа сообщества (право «Сообщения сообщества») |
| `VK_PEER_ID` | id беседы менеджеров: `2000000000` + номер беседы |
| `VK_CONFIRMATION_CODE` | строка подтверждения Callback API |
| `VK_SECRET_KEY` | секретный ключ Callback API |
| `VK_GROUP_ID` | id сообщества |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | запасной канал: копия заявок и сообщений чата на почту (необязательно) |
| `MAIL_TO`, `MAIL_FROM` | получатель и отправитель писем запасного канала |

Таблицы Payload лежат в отдельной схеме PostgreSQL `payload`, поэтому не пересекаются с таблицами чата поддержки.

## Запуск локально

Нужны Node.js `^22.23.5`, `^24.22.3` или `>=26.13.1` (требование Payload 3.95; для Next.js достаточно 20.9), pnpm и PostgreSQL.

1. Создайте базу: `createdb central_adv`.
2. Заполните `.env.local` (`DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL=http://localhost:3000`).
3. Установите зависимости: `pnpm install`.
4. Создайте таблицы чата поддержки: `pnpm db:migrate:chat`.
5. Запустите сайт: `pnpm dev`. В режиме разработки Payload сам синхронизирует схему базы (`push`), миграции для этого не нужны.
6. Откройте http://localhost:3000/admin.

### Первый администратор

При первом открытии `/admin` Payload покажет форму «Создать первого пользователя». Введите email и пароль: этот пользователь автоматически получает роль `admin`. Дальше в разделе «Пользователи» администратор создаёт редакторов (`editor`): они управляют только контентом (статьи, кейсы, медиа) и не видят список пользователей.

### Перенос существующего контента (сид)

Один раз после создания базы импортируйте блог и кейсы из прежних файлов (`src/lib/blog/articles.ts`, `src/content/cases.json`, `public/blog/*`):

```bash
pnpm seed:legacy
```

Скрипт загружает изображения в Media, создаёт статьи и кейсы опубликованными и связывает похожие кейсы. Записи ищутся по слагу, поэтому повторный запуск ничего не дублирует и не перезаписывает.

## Скрипты

| Команда | Что делает |
| --- | --- |
| `pnpm dev` / `pnpm build` / `pnpm start` | стандартные команды Next.js |
| `pnpm generate:types` | обновляет `payload-types.ts` после изменения коллекций |
| `pnpm generate:importmap` | обновляет import map админки (нужно при добавлении кастомных компонентов) |
| `pnpm db:migrate` | миграции чата поддержки и затем `payload migrate` |
| `pnpm db:migrate:chat` | только таблицы чата поддержки |
| `pnpm db:migrate:create <имя>` | создаёт миграцию Payload после изменения коллекций |
| `pnpm seed:legacy` | импорт блога и кейсов из прежних файлов |

### Как менять структуру коллекций

1. Измените коллекцию в `src/payload/collections`.
2. `pnpm generate:types`.
3. `pnpm db:migrate:create <имя>` и закоммитьте новые файлы из `src/migrations`.

## Развёртывание на Linux-сервере (Node.js + PostgreSQL)

Версии: Node.js `^22.23.5` (22 LTS), `^24.22.3` или `>=26.13.1`, PostgreSQL 14+, pnpm.

1. Подготовьте базу и пользователя:
   ```sql
   CREATE USER central WITH PASSWORD '...';
   CREATE DATABASE central_adv OWNER central;
   ```
2. Склонируйте проект и задайте переменные окружения (например, в `/etc/central-adv.env` или через `systemd`/`pm2`). Обязательно: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`, `MEDIA_DIR` (рекомендуется абсолютный путь, например `/var/lib/central-adv/media`), `NODE_ENV=production`.
3. Подготовьте папку для медиа. Пользователь, от которого запускается Node.js, должен иметь право записи:
   ```bash
   sudo mkdir -p /var/lib/central-adv/media
   sudo chown -R <пользователь-сервиса>:<группа> /var/lib/central-adv/media
   sudo chmod 750 /var/lib/central-adv/media
   ```
4. Установите зависимости и соберите проект: `pnpm install --frozen-lockfile && pnpm build`. Сборка не требует доступа к базе: если база недоступна, страницы блога и кейсов покажут сообщение об ошибке и обновятся при следующем запросе, когда база появится.
5. Примените миграции: `NODE_ENV=production pnpm db:migrate`.
6. При первом деплое импортируйте контент: `NODE_ENV=production pnpm seed:legacy`, затем откройте `/admin` и создайте первого администратора.
7. Запустите сервер: `NODE_ENV=production pnpm start` (порт задаётся `PORT`, по умолчанию 3000). Для постоянной работы используйте `systemd` или `pm2`, перед Node.js поставьте nginx с HTTPS.
8. Nginx: проксируйте весь сайт на Node.js и увеличьте `client_max_body_size` (например, до `20m`), чтобы загружать изображения. Файлы из `MEDIA_DIR` отдаёт сам Payload по адресу `/api/media/file/<имя файла>`.
9. Настройте Callback API в VK (см. «Чат поддержки»).

Обновление сайта: `git pull && pnpm install --frozen-lockfile && pnpm build && NODE_ENV=production pnpm db:migrate`, затем перезапуск сервиса.

Изменения в админке появляются на сайте сразу после сохранения (`revalidatePath` в хуках коллекций), пересборка не нужна. Страницы дополнительно обновляются не реже раза в минуту.

### Бэкапы

Резервная копия состоит из двух частей, их нужно сохранять вместе:

- база данных (все таблицы, включая чат поддержки и схему `payload`):
  ```bash
  pg_dump -Fc -h 127.0.0.1 -U central central_adv > /var/backups/central-adv/db-$(date +%F).dump
  ```
- папка медиа:
  ```bash
  tar -czf /var/backups/central-adv/media-$(date +%F).tar.gz -C /var/lib/central-adv media
  ```

Пример расписания (`crontab -e`, каждую ночь в 03:00, хранить 14 дней):

```cron
0 3 * * * pg_dump -Fc -h 127.0.0.1 -U central central_adv > /var/backups/central-adv/db-$(date +\%F).dump && tar -czf /var/backups/central-adv/media-$(date +\%F).tar.gz -C /var/lib/central-adv media && find /var/backups/central-adv -type f -mtime +14 -delete
```

Для `pg_dump` в cron задайте пароль через `~/.pgpass`. Периодически проверяйте восстановление: `pg_restore -d central_adv_test db-YYYY-MM-DD.dump`.

## Чат поддержки

1. Создайте таблицы (команда идемпотентная): `pnpm db:migrate:chat` (или `pnpm db:migrate`, если нужны и миграции Payload).
2. В сообществе VK включите сообщения и добавьте его в беседу менеджеров с правом администратора (чтобы оно видело ответы). Callback API: Управление → Работа с API → Callback API, версия API 5.199, адрес `https://<домен>/api/vk/callback`, укажите секретный ключ (`VK_SECRET_KEY`) и включите событие «Входящее сообщение».
3. Заявки и сообщения посетителей приходят в беседу `VK_PEER_ID`. Сообщение чата начинается с тега `#s_XXXXXX`. Чтобы ответить посетителю, нажмите «Ответить» на это сообщение: ответ появится в чате на сайте в течение 3 секунд (15 секунд, если чат закрыт). Сообщения без «Ответить» игнорируются.
4. Если VK недоступен, заявки и чат на сайте продолжают работать, ошибка пишется в лог, а копия уходит на почту (SMTP).

## Структура проекта (Payload)

- `payload.config.ts` — конфигурация Payload (PostgreSQL, SEO-плагин, русский язык админки).
- `src/payload/collections` — коллекции `users`, `media`, `articles`, `cases`.
- `src/app/(payload)` — админка и REST API; `src/app/(site)` — сайт (отдельные корневые layout).
- `src/lib/blog`, `src/lib/cases.ts` — чтение опубликованного контента через Local API.
- `src/migrations` — миграции Postgres.
- `scripts/seed-from-legacy.ts` — импорт прежнего контента.

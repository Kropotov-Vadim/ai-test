# Telegram-бот

Проект на Node.js 22+ и TypeScript. HTTP-сервер Hono принимает обновления на `POST /tg/webhook`. Адаптер передаёт текст обработчику и отправляет ответы напрямую через Telegram Bot API.

## Локальный запуск

1. Создайте бота через [@BotFather](https://t.me/BotFather) командой `/newbot`.
2. Если файла `.env` ещё нет, скопируйте `.env.example` в `.env`. Задайте `TELEGRAM_BOT_TOKEN`. Для нового окружения сгенерируйте `TELEGRAM_WEBHOOK_SECRET` командой `node -p "require('node:crypto').randomBytes(32).toString('hex')"` и сохраните значение в `.env`.
3. Установите [cloudflared](https://developers.cloudflare.com/tunnel/downloads/) и убедитесь, что он доступен в `PATH`.
4. Выполните `npm install`, затем `npm run tunnel`. Оставьте терминал открытым и дождитесь сообщения об обновлении `TELEGRAM_WEBHOOK_ORIGIN` в `.env`. Туннель использует `PORT` из окружения или `.env` (по умолчанию `3000`).
5. Во втором терминале запустите `npm run dev`. После сообщения об успешном запуске отправьте боту `/start`.

Для проверки типов выполните `npm run check`. Чтобы запустить собранный проект, задайте публичный HTTPS-адрес в `TELEGRAM_WEBHOOK_ORIGIN`, выполните `npm run build` и запустите `npm start`.

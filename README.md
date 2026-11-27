# Telegram-бот

Проект на Node.js 22+ и TypeScript. Бот использует [grammY](https://grammy.dev/) и получает обновления через long polling.

## Локальный запуск

1. Создайте бота через [@BotFather](https://t.me/BotFather) командой `/newbot`.
2. Скопируйте `.env.example` в `.env` и задайте `TELEGRAM_BOT_TOKEN`.
3. Выполните `npm install`, затем `npm run dev`.
4. Отправьте боту `/start` в Telegram.

Для проверки типов используйте `npm run check`. Чтобы запустить собранный проект, выполните `npm run build`, затем `npm start`.

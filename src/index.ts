import { telegramAdapter } from "./adapter/telegram-bot-adapter.js";
import { echoPresentation } from "./presentation/echo-message-handler.js";

const token = process.env.TELEGRAM_BOT_TOKEN?.trim();

if (!token) {
  console.error("Задайте TELEGRAM_BOT_TOKEN в файле .env или в окружении.");
  process.exit(1);
}

const bot = telegramAdapter.create(token, echoPresentation.handleMessage);

process.once("SIGINT", () => void bot.stop());
process.once("SIGTERM", () => void bot.stop());

try {
  await bot.start();
} catch {
  console.error("Не удалось запустить бота. Проверьте токен и подключение к Telegram.");
  process.exitCode = 1;
}

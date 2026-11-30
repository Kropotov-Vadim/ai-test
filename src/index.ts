import { Bot } from "grammy";

const token = process.env.TELEGRAM_BOT_TOKEN?.trim();

if (!token) {
  console.error("Задайте TELEGRAM_BOT_TOKEN в файле .env или в окружении.");
  process.exit(1);
}

const bot = new Bot(token);

bot.on("message:text", async (ctx) => {
  const reply = `🔁 Я повторяю за тобой: ${ctx.message.text}`;
  const parts = reply.match(/[\s\S]{1,4096}/gu) ?? [];

  for (const part of parts) {
    await ctx.reply(part);
  }
});

bot.catch(({ ctx }) => {
  console.error("Ошибка обработки обновления", ctx.update.update_id);
});

process.once("SIGINT", () => void bot.stop());
process.once("SIGTERM", () => void bot.stop());

try {
  await bot.start({
    allowed_updates: ["message"],
    onStart: ({ username }) => console.log("Бот запущен", "@" + username),
  });
} catch {
  console.error("Не удалось запустить бота. Проверьте токен и подключение к Telegram.");
  process.exitCode = 1;
}

import { serve } from "@hono/node-server";
import { frankfurterAdapter } from "./adapter/frankfurter-adapter.js";
import { telegramAdapter } from "./adapter/telegram-bot-adapter.js";
import { weatherApiAdapter } from "./adapter/weather-api-adapter.js";
import { telegramWebhookRoutes } from "./presentation/telegram-webhook-routes.js";
import { startupErrors } from "./startup-errors.js";

const token = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? "";
const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() ?? "";
const origin = process.env.TELEGRAM_WEBHOOK_ORIGIN?.trim() ?? "";
const port = Number(process.env.PORT ?? 3000);
const weatherKey = process.env.WEATHER_KEY?.trim() ?? "";

try {
  const webhookOrigin = startupErrors.validate({ token, secret, origin, port, weatherKey });
  const webhookUrl = new URL("/tg/webhook", webhookOrigin).href;
  const app = telegramWebhookRoutes.create({
    token, secret,
    getUsdRate: frankfurterAdapter.getUsdRate,
    getWeather: (city) => weatherApiAdapter.getCurrent(weatherKey, city),
  });
  const server = serve({ fetch: app.fetch, port }, async ({ port }) => {
    console.log("Hono слушает порт", port);

    try {
      await telegramAdapter.setWebhook(token, webhookUrl, secret);
      console.log("Бот запущен. Вебхук зарегистрирован в Telegram.");
    } catch {
      startupErrors.report(new Error("Не удалось зарегистрировать вебхук в Telegram."));
      server.close();
    }
  });

  server.on("error", startupErrors.report);
  const stop = () => server.close();
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
} catch (error) {
  startupErrors.report(error);
}

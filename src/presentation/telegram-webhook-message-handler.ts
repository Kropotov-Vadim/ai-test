import { timingSafeEqual } from "node:crypto";
import type { Context } from "hono";
import { telegramAdapter, type TelegramUpdate } from "../adapter/telegram-bot-adapter.js";
import { currencyPresentation } from "./currency-message-handler.js";
import type { GetUsdRate } from "../application/currency-use-case.js";
import { echoPresentation } from "./echo-message-handler.js";
import { weatherPresentation } from "./weather-message-handler.js";
import type { GetWeather } from "../application/weather-use-case.js";

export type WebhookSettings = {
  token: string;
  secret: string;
  getWeather: GetWeather;
  getUsdRate: GetUsdRate;
};

async function handleWebhook(
  ctx: Context,
  { token, secret, getWeather, getUsdRate }: WebhookSettings,
): Promise<Response> {
  const expectedSecret = Buffer.from(secret);
  const receivedSecret = Buffer.from(ctx.req.header("X-Telegram-Bot-Api-Secret-Token") ?? "");
  if (
    receivedSecret.length !== expectedSecret.length ||
    !timingSafeEqual(receivedSecret, expectedSecret)
  ) {
    return ctx.text("Unauthorized", 401);
  }

  let update: TelegramUpdate | null;
  try {
    update = await ctx.req.json<TelegramUpdate | null>();
  } catch {
    return ctx.text("Invalid JSON", 400);
  }

  if (!update || !Number.isSafeInteger(update.update_id)) {
    return ctx.text("Invalid update", 400);
  }

  const text = update.message?.text;
  const chatId = update.message?.chat?.id;
  if (typeof text !== "string" || typeof chatId !== "number" || !Number.isSafeInteger(chatId)) {
    return ctx.body(null, 200);
  }

  try {
    const reply = (message: string) => telegramAdapter.sendMessage(token, chatId, message);
    const handled = await currencyPresentation.handleMessage(text, getUsdRate, reply)
      || await weatherPresentation.handleMessage(text, getWeather, reply);
    if (!handled) {
      await echoPresentation.handleMessage(text, reply);
    }
    return ctx.body(null, 200);
  } catch {
    console.error("Ошибка обработки обновления Telegram", update.update_id);
    return ctx.text("Failed to process update", 500);
  }
}

export const telegramWebhookPresentation = {
  handleWebhook,
};

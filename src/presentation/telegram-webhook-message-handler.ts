import { timingSafeEqual } from "node:crypto";
import type { Context } from "hono";
import { telegramAdapter, type TelegramUpdate } from "../adapter/telegram-bot-adapter.js";
import { echoPresentation } from "./echo-message-handler.js";

async function handleWebhook(
  ctx: Context,
  { token, secret }: { token: string; secret: string },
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
    await echoPresentation.handleMessage(text, (reply) => telegramAdapter.sendMessage(token, chatId, reply));
    return ctx.body(null, 200);
  } catch {
    console.error("Ошибка обработки обновления Telegram", update.update_id);
    return ctx.text("Failed to process update", 500);
  }
}

export const telegramWebhookPresentation = {
  handleWebhook,
};

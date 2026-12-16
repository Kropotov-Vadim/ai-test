import { Hono } from "hono";
import { telegramWebhookPresentation, type WebhookSettings } from "./telegram-webhook-message-handler.js";

export const telegramWebhookRoutes = {
  create(settings: WebhookSettings) {
    const app = new Hono();
    app.post("/tg/webhook", (ctx) => telegramWebhookPresentation.handleWebhook(ctx, settings));
    app.notFound((ctx) => ctx.text("Not Found", 404));
    return app;
  },
};

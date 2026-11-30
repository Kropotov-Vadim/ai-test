import { Hono } from "hono";
import { telegramWebhookPresentation } from "./telegram-webhook-message-handler.js";

export const telegramWebhookRoutes = {
  create(settings: { token: string; secret: string }) {
    const app = new Hono();
    app.post("/tg/webhook", (ctx) => telegramWebhookPresentation.handleWebhook(ctx, settings));
    app.notFound((ctx) => ctx.text("Not Found", 404));
    return app;
  },
};

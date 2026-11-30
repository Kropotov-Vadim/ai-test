import { Bot } from "grammy";

const MAX_MESSAGE_LENGTH = 4096;
const messageParts = new RegExp(`[\\s\\S]{1,${MAX_MESSAGE_LENGTH}}`, "gu");

type TextHandler = (text: string, reply: (text: string) => Promise<void>) => Promise<void>;

export const telegramAdapter = {
  create(token: string, handleText: TextHandler) {
    const bot = new Bot(token);

    bot.on("message:text", async (ctx) => {
      await handleText(ctx.message.text, async (reply) => {
        for (const part of reply.match(messageParts) ?? []) {
          await ctx.reply(part);
        }
      });
    });

    bot.catch(({ ctx }) => {
      console.error("Ошибка обработки обновления", ctx.update.update_id);
    });

    return {
      start: () =>
        bot.start({
          allowed_updates: ["message"],
          onStart: ({ username }) => console.log("Бот запущен", "@" + username),
        }),
      stop: () => bot.stop(),
    };
  },
};

import { currency, type GetUsdRate } from "../application/currency-use-case.js";

export const currencyPresentation = {
  async handleMessage(
    text: string,
    getUsdRate: GetUsdRate,
    reply: (text: string) => Promise<void>,
  ): Promise<boolean> {
    const command = /^\/currency(?:@\w+)?(?=\s|$)/i.exec(text);
    if (!command) return false;

    const args = text.slice(command[0].length).trim();
    const match = /^(\d+(?:[.,]\d+)?)\s+([a-z]{3})$/i.exec(args);
    const amount = Number(match?.[1].replace(",", "."));
    if (!match || !Number.isFinite(amount) || amount <= 0) {
      await reply("Укажите положительную сумму и код валюты. Например, /currency 100 EUR");
      return true;
    }

    await reply(await currency.createReply(amount, match[2].toUpperCase(), getUsdRate));
    return true;
  },
};

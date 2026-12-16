export type GetUsdRate = (code: string) => Promise<{ rate: number; date: string } | null>;

const dollars = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const currency = {
  async createReply(amount: number, code: string, getUsdRate: GetUsdRate): Promise<string> {
    if (code === "USD") return `${dollars.format(amount)} USD`;

    try {
      const result = await getUsdRate(code);
      if (!result) return `Курс ${code} к USD недоступен. Проверьте код валюты.`;

      const total = dollars.format(amount * result.rate);
      return `${amount} ${code} ≈ ${total} USD\nКурс Frankfurter за ${result.date}`;
    } catch {
      return "Не удалось получить курс валюты. Попробуйте позже.";
    }
  },
};

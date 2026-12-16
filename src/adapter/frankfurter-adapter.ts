import type { GetUsdRate } from "../application/currency-use-case.js";

export const frankfurterAdapter = {
  async getUsdRate(code: string): ReturnType<GetUsdRate> {
    const response = await fetch(`https://api.frankfurter.dev/v2/rate/${code}/USD`, {
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 404 || response.status === 422) return null;
    if (!response.ok) throw new Error(`Frankfurter HTTP ${response.status}`);

    const { base, quote, rate, date } = await response.json();
    if (
      base !== code || quote !== "USD" || !Number.isFinite(rate) || rate <= 0 ||
      typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      throw new Error("Некорректный ответ Frankfurter");
    }
    return { rate, date };
  },
};

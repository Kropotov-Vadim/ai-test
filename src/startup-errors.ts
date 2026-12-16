export const startupErrors = {
  validate({ token, secret, origin, port, weatherKey }: {
    weatherKey: string;
    token: string;
    secret: string;
    origin: string;
    port: number;
  }): URL {
    if (!token) {
      throw new Error("Задайте TELEGRAM_BOT_TOKEN в файле .env или в окружении.");
    }

    if (!/^[A-Za-z0-9_-]{1,256}$/.test(secret)) {
      throw new Error("Задайте корректный TELEGRAM_WEBHOOK_SECRET в файле .env или в окружении.");
    }

    if (!origin) {
      throw new Error("Задайте TELEGRAM_WEBHOOK_ORIGIN в файле .env или в окружении.");
    }

    const url = URL.canParse(origin) ? new URL(origin) : undefined;
    if (!url || url.protocol !== "https:" || url.href !== url.origin + "/") {
      throw new Error("TELEGRAM_WEBHOOK_ORIGIN должен содержать публичный HTTPS-адрес без пути.");
    }

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("PORT должен быть целым числом от 1 до 65535.");
    }

    if (!weatherKey) {
      throw new Error("Задайте WEATHER_KEY в файле .env или в окружении.");
    }

    return url;
  },

  report(error: unknown): void {
    console.error(error instanceof Error ? error.message : "Не удалось запустить сервер.");
    process.exitCode = 1;
  },
};

export type GetWeather = (city: string) => Promise<{
  city: string;
  condition: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windKph: number;
} | null>;

export const weather = {
  async createReply(city: string, getWeather: GetWeather): Promise<string> {
    if (!city) return "Укажите город. Например, /weather Нижний Новгород";

    try {
      const data = await getWeather(city);
      if (!data) return "Город не найден. Проверьте название и попробуйте ещё раз.";

      return [
        `Сейчас в городе ${data.city} — ${data.condition}`,
        `${data.temperature} °C, ощущается как ${data.feelsLike} °C`,
        `Влажность ${data.humidity}% · Ветер ${data.windKph} км/ч`,
      ].join("\n");
    } catch {
      return "Не удалось получить погоду. Попробуйте позже.";
    }
  },
};

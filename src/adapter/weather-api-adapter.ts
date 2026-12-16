import type { GetWeather } from "../application/weather-use-case.js";

export const weatherApiAdapter = {
  async getCurrent(key: string, city: string): ReturnType<GetWeather> {
    const url = new URL("https://api.weatherapi.com/v1/current.json");
    url.search = new URLSearchParams({ key, q: city, lang: "ru" }).toString();
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const { location, current, error } = await response.json();
    if (response.status === 400 && error?.code === 1006) return null;

    if (
      !response.ok ||
      typeof location?.name !== "string" ||
      typeof current?.condition?.text !== "string" ||
      ![current.temp_c, current.feelslike_c, current.humidity, current.wind_kph].every(Number.isFinite)
    ) {
      throw new Error("Некорректный ответ WeatherAPI");
    }

    return {
      city: location.name,
      condition: current.condition.text.trim(),
      temperature: current.temp_c,
      feelsLike: current.feelslike_c,
      humidity: current.humidity,
      windKph: current.wind_kph,
    };
  },
};

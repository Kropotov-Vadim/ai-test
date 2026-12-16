import { weather, type GetWeather } from "../application/weather-use-case.js";

export const weatherPresentation = {
  async handleMessage(
    text: string,
    getWeather: GetWeather,
    reply: (text: string) => Promise<void>,
  ): Promise<boolean> {
    const command = /^\/weather(?:@[\w]+)?(?=\s|$)/i.exec(text);
    if (!command) return false;

    const city = text.slice(command[0].length).trim();
    await reply(await weather.createReply(city, getWeather));
    return true;
  },
};

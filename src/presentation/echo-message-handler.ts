import { echo } from "../application/echo-use-case.js";

export const echoPresentation = {
  async handleMessage(text: string, reply: (text: string) => Promise<void>): Promise<void> {
    await reply(echo.createReply(text));
  },
};

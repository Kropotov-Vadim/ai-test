const MAX_MESSAGE_LENGTH = 4096;
const messageParts = new RegExp(`[\\s\\S]{1,${MAX_MESSAGE_LENGTH}}`, "gu");

export type TelegramUpdate = {
  update_id: number;
  message?: { text?: string; chat?: { id?: number } };
};

async function callTelegram<Result>(
  token: string,
  method: "setWebhook" | "sendMessage" | "getUpdates",
  payload: object,
): Promise<Result> {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });

  const result: { ok?: boolean; result: Result } | null = await response.json();
  if (!response.ok || result?.ok !== true) {
    throw new Error(`Telegram Bot API: ${method} failed (HTTP ${response.status})`);
  }
  return result.result;
}

export const telegramAdapter = {
  async setWebhook(token: string, url: string, secret: string): Promise<void> {
    await callTelegram(token, "setWebhook", {
      url,
      allowed_updates: ["message"],
      secret_token: secret,
    });
  },

  async sendMessage(token: string, chatId: number, text: string): Promise<void> {
    for (const part of text.match(messageParts) ?? []) {
      await callTelegram(token, "sendMessage", { chat_id: chatId, text: part });
    }
  },

  getUpdates(token: string, offset?: number): Promise<TelegramUpdate[]> {
    return callTelegram<TelegramUpdate[]>(token, "getUpdates", { offset });
  },
};

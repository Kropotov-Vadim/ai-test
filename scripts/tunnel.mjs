import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { parseEnv } from "node:util";

const envFile = ".env";
const originPattern = /https:\/\/[a-z0-9-]+\.trycloudflare\.com(?=[\s|/]|$)/i;
const originSetting = /^[ \t]*(?:export[ \t]+)?TELEGRAM_WEBHOOK_ORIGIN[ \t]*=.*$/m;

function readEnvFile() {
  return readFileSync(envFile, { encoding: "utf8", flag: "a+" });
}

function saveOrigin(origin) {
  const contents = readEnvFile();
  const setting = `TELEGRAM_WEBHOOK_ORIGIN=${origin}`;
  const newline = contents.includes("\r\n") ? "\r\n" : "\n";
  const separator = contents && !contents.endsWith("\n") ? newline : "";
  const updated = originSetting.test(contents)
    ? contents.replace(originSetting, setting)
    : contents + separator + setting + newline;
  writeFileSync(envFile, updated);
}

const port = Number(process.env.PORT ?? parseEnv(readEnvFile()).PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("PORT должен быть целым числом от 1 до 65535.");
  process.exit(1);
}

const tunnel = spawn("cloudflared", ["tunnel", "--url", `http://127.0.0.1:${port}`], {
  stdio: ["inherit", "pipe", "pipe"],
});

let stopping = false;
let origin;
let connected = false;
let ready = false;
const startupTimer = setTimeout(() => {
  console.error("cloudflared не подготовил туннель за 60 секунд.");
  stop(1);
}, 60_000);

function stop(code) {
  if (stopping) {
    return;
  }

  stopping = true;
  clearTimeout(startupTimer);
  process.exitCode = code;
  tunnel.kill();
}

for (const [input, output] of [[tunnel.stdout, process.stdout], [tunnel.stderr, process.stderr]]) {
  const lines = createInterface({ input });
  lines.on("line", (line) => {
    output.write(line + "\n");
    if (ready || stopping) {
      return;
    }

    origin ??= line.match(originPattern)?.[0];
    connected ||= line.includes("Registered tunnel connection");
    if (!origin || !connected) {
      return;
    }

    try {
      saveOrigin(origin);
    } catch {
      console.error("Не удалось записать TELEGRAM_WEBHOOK_ORIGIN в .env.");
      stop(1);
      return;
    }

    ready = true;
    clearTimeout(startupTimer);
    console.log("TELEGRAM_WEBHOOK_ORIGIN обновлён в .env.");
  });
}

tunnel.on("error", (error) => {
  console.error(`Ошибка cloudflared (${error.code}). Проверьте, что он доступен в PATH.`);
  stop(1);
});

tunnel.on("close", (code) => {
  if (!stopping && !ready) {
    console.error("cloudflared завершился до готовности туннеля.");
  }
  stop(ready ? code ?? 1 : code || 1);
});

process.once("SIGINT", () => stop(130));
process.once("SIGTERM", () => stop(143));

import { createServer } from "node:http";
import { createProvider } from "@builderbot/bot";
import { MetaProvider } from "@builderbot/provider-meta";
import { service, signed } from "./flow.mjs";

import { mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { loadConfig, startAdmin } from "./admin.mjs";
import { tracking, openNow } from "./tracking.mjs";

process.umask(0o077);
const dir = process.env.CS_BOT_DIR || "./.state";
mkdirSync(dir, { recursive: true, mode: 0o700 });
const cfg = { ...process.env, ...loadConfig(dir) };
openNow(cfg.OPEN_HOURS, Date.now());
const db = new DatabaseSync(dir + "/delivery.db");
db.exec(
  "CREATE TABLE IF NOT EXISTS delivered (id TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
);
const key = (id) => createHash("sha256").update(id).digest("hex");
const journal = {
  has: (id, t) =>
    Boolean(
      db
        .prepare("SELECT 1 FROM delivered WHERE id=? AND expires>?")
        .get(key(id), t),
    ),
  record: (id, t) =>
    db
      .prepare("INSERT OR REPLACE INTO delivered VALUES (?,?)")
      .run(key(id), t + 3660000),
};
let sent = 0,
  failed = 0;

for (const key of [
  "WHATSAPP_TOKEN",
  "WHATSAPP_PHONE_NUMBER_ID",
  "WHATSAPP_VERIFY_TOKEN",
  "WHATSAPP_APP_SECRET",
  "WHATSAPP_GRAPH_VERSION",
  "STORE_NAME",
  "MENU_URL",
  "HUMAN_PHONE",
]) {
  if (!cfg[key]?.trim()) throw new Error("Configuração ausente — " + key);
}
if (
  !/^v\d+\.\d+$/.test(cfg.WHATSAPP_GRAPH_VERSION) ||
  !/^\d+$/.test(cfg.WHATSAPP_PHONE_NUMBER_ID) ||
  !/^\d{8,15}$/.test(cfg.HUMAN_PHONE) ||
  new URL(cfg.MENU_URL).protocol !== "https:"
) {
  throw new Error("Confira versão, telefone e cardápio HTTPS.");
}
const provider = createProvider(MetaProvider, {
  jwtToken: cfg.WHATSAPP_TOKEN,
  numberId: cfg.WHATSAPP_PHONE_NUMBER_ID,
  version: cfg.WHATSAPP_GRAPH_VERSION,
});
const send = async (to, text) => {
  const result = await provider.sendText(to, text, null, false);
  if (!result?.messages?.[0]?.id) {
    failed++;
    throw new Error("Falha no envio");
  }
  sent++;
};
const orders = tracking(cfg, send);
const handle = service(cfg, send, Date.now, orders, journal);
startAdmin(
  cfg,
  dir,
  () =>
    sent +
    " envios aceitos · " +
    failed +
    " falhas de envio · " +
    orders.count +
    " acompanhamentos ativos",
);
setInterval(() => {
  db.prepare("DELETE FROM delivered WHERE expires<=?").run(Date.now());
  void orders.poll();
}, 60000).unref();
createServer(async (req, res) => {
  const finish = (code, body = "") => {
    res.writeHead(code, { "Content-Type": "text/plain" });
    res.end(body);
  };
  try {
    const { pathname, searchParams: q } = new URL(req.url, "http://localhost");
    if (pathname !== "/webhook") return finish(404);
    if (req.method === "GET") {
      if (
        q.get("hub.mode") !== "subscribe" ||
        q.get("hub.verify_token") !== cfg.WHATSAPP_VERIFY_TOKEN
      )
        return finish(403);
      return finish(200, q.get("hub.challenge") ?? "");
    }
    if (req.method !== "POST") return finish(405);
    const chunks = [];
    let length = 0;
    for await (const part of req) {
      if ((length += part.length) > 262144) return finish(413);
      chunks.push(part);
    }
    const raw = Buffer.concat(chunks);
    if (
      !signed(raw, req.headers["x-hub-signature-256"], cfg.WHATSAPP_APP_SECRET)
    )
      return finish(403);
    await handle(JSON.parse(raw.toString()));
    finish(200);
  } catch {
    finish(503);
  }
}).listen(3105, "127.0.0.1");

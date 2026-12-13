import { createServer } from "node:http";
import { createProvider } from "@builderbot/bot";
import { MetaProvider } from "@builderbot/provider-meta";
import { service, signed } from "./flow.mjs";

const cfg = process.env;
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
const handle = service(cfg, async (to, text) => {
  const result = await provider.sendText(to, text, null, false);
  if (!result?.messages?.[0]?.id) throw new Error("Falha no envio");
});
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

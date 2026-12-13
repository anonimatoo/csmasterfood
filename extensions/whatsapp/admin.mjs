import { createServer } from "node:http";
import { createHash, timingSafeEqual } from "node:crypto";
import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { openNow } from "./tracking.mjs";

const labels = {
  STORE_NAME: "Estabelecimento",
  MENU_URL: "Link HTTPS do cardápio",
  HUMAN_PHONE: "Telefone da equipe com DDI",
  WELCOME_TEXT: "Mensagem inicial",
  OPEN_HOURS: "Horário diário em São Paulo (HH:MM-HH:MM)",
  STORE_HOURS: "Horários exibidos",
  CLOSED_TEXT: "Mensagem fora do horário",
  DELIVERY_INFO: "Entrega",
  PICKUP_INFO: "Retirada",
  FAQ_TEXT: "Dúvidas frequentes",
  WHATSAPP_PHONE_NUMBER_ID: "Identificador do número",
  WHATSAPP_GRAPH_VERSION: "Versão da Graph API",
  WHATSAPP_TOKEN: "Token de acesso",
  WHATSAPP_APP_SECRET: "Segredo do aplicativo",
  WHATSAPP_VERIFY_TOKEN: "Token de verificação",
};
const hidden = new Set([
  "WHATSAPP_TOKEN",
  "WHATSAPP_APP_SECRET",
  "WHATSAPP_VERIFY_TOKEN",
]);
const escape = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;")
    .replaceAll(">", "&gt;");
const digest = (s) => createHash("sha256").update(s).digest();
export function loadConfig(dir) {
  try {
    return JSON.parse(readFileSync(dir + "/settings.json", "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}
export function startAdmin(config, dir, metrics) {
  const key = process.env.CS_BOT_ADMIN_PASSWORD;
  if (!key) return;
  if (key.length < 20)
    throw Error("Use uma senha administrativa de pelo menos 20 caracteres.");
  const expected = digest(
    "Basic " + Buffer.from("admin:" + key).toString("base64"),
  );
  createServer(async (req, res) => {
    const end = (status, data = "") => {
      res.writeHead(status);
      res.end(data);
    };
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
    );
    if (req.headers.host !== "127.0.0.1:3106" || req.url !== "/")
      return end(404);
    if (!timingSafeEqual(expected, digest(req.headers.authorization ?? ""))) {
      res.setHeader("WWW-Authenticate", 'Basic realm="CS Master Food"');
      return end(401);
    }
    try {
      const saved = loadConfig(dir);
      if (req.method === "POST") {
        if (
          req.headers.origin !== "http://127.0.0.1:3106" ||
          req.headers["content-type"] !== "application/x-www-form-urlencoded"
        )
          return end(403);
        let size = 0;
        const parts = [];
        for await (const part of req) {
          if ((size += part.length) > 65536) return end(413);
          parts.push(part);
        }
        const form = new URLSearchParams(Buffer.concat(parts).toString());
        const next = {
          ...saved,
          NOTIFICATIONS: form.has("NOTIFICATIONS") ? "1" : "0",
        };
        for (const name of Object.keys(labels)) {
          const v = (form.get(name) ?? "").trim();
          if (v.length > 700) return end(400, "Campo acima do limite.");
          if (v || !hidden.has(name)) next[name] = v;
        }
        const url = new URL(next.MENU_URL);
        if (
          url.protocol !== "https:" ||
          url.username ||
          url.password ||
          !next.STORE_NAME ||
          !/^\d{8,15}$/.test(next.HUMAN_PHONE) ||
          !/^\d+$/.test(next.WHATSAPP_PHONE_NUMBER_ID) ||
          !/^v\d+\.\d+$/.test(next.WHATSAPP_GRAPH_VERSION)
        )
          return end(400, "Revise os dados.");
        openNow(next.OPEN_HOURS, Date.now());
        writeFileSync(dir + "/settings.tmp", JSON.stringify(next), {
          mode: 0o600,
        });
        renameSync(dir + "/settings.tmp", dir + "/settings.json");
        return end(
          200,
          'Configuração salva. Reinicie o serviço para aplicar. <a href="/">Voltar</a>',
        );
      }
      if (req.method !== "GET") return end(405);
      const values = { ...config, ...saved };
      const fields = Object.entries(labels)
        .map(
          ([name, label]) =>
            "<label>" +
            label +
            '<input maxlength="700" name="' +
            name +
            '" ' +
            (hidden.has(name)
              ? 'type="password" autocomplete="new-password" placeholder="Manter valor atual"'
              : 'value="' + escape(values[name]) + '"') +
            "></label>",
        )
        .join("");
      end(
        200,
        '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CS Master Food · Atendimento</title><style>body{font:16px system-ui;margin:auto;max-width:800px;padding:24px;color:#171717;border-top:6px solid #d71920}small{color:#b6171b;font-weight:bold}form{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}input:not([type=checkbox]){display:block;border:1px solid #aaa;border-radius:8px;padding:12px;box-sizing:border-box;width:100%;margin-top:6px;font:inherit}button{background:#d71920;color:white;border:0;border-radius:10px;font:bold 16px system-ui;padding:14px}p{background:#fff4ec;padding:16px;border-radius:12px}</style><small>CS MASTER FOOD · FIRE EDITION</small><h1>Atendimento via WhatsApp</h1><p>' +
          escape(metrics()) +
          '</p><form method="post">' +
          fields +
          '<label><input type="checkbox" name="NOTIFICATIONS" ' +
          (values.NOTIFICATIONS === "1" ? "checked" : "") +
          "> Avisos mediante consentimento</label><button>Salvar configuração</button></form><p>Alterações entram em vigor após reiniciar o serviço. Campos secretos vazios mantêm os valores atuais. Os dados alterados são salvos localmente com acesso restrito.</p></html>",
      );
    } catch {
      return end(
        400,
        "Não foi possível salvar. Confira o horário e os campos obrigatórios.",
      );
    }
  }).listen(3106, "127.0.0.1");
}

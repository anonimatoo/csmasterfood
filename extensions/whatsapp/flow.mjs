import { openNow, tracking } from "./tracking.mjs";
import { createHmac, timingSafeEqual } from "node:crypto";

export function signed(raw, signature, secret) {
  if (!secret || !/^sha256=[a-f0-9]{64}$/.test(signature ?? "")) return false;
  return timingSafeEqual(
    createHmac("sha256", secret).update(raw).digest(),
    Buffer.from(signature.slice(7), "hex"),
  );
}

export function service(
  config,
  send,
  now = Date.now,
  orders = tracking(config, send, now),
  journal = null,
) {
  const seen = new Map(),
    paused = new Map();
  return async (payload) => {
    if (payload.object !== "whatsapp_business_account") return;
    const time = now();
    for (const map of [seen, paused]) {
      for (const [key, expiry] of map) if (expiry <= time) map.delete(key);
    }
    for (const entry of payload.entry ?? [])
      for (const change of entry.changes ?? []) {
        const value = change.value;
        if (
          change.field !== "messages" ||
          value?.metadata?.phone_number_id !== config.WHATSAPP_PHONE_NUMBER_ID
        )
          continue;
        for (const msg of value.messages ?? []) {
          const { id, from } = msg;
          if (
            !id ||
            seen.has(id) ||
            journal?.has(id, time) ||
            msg.type !== "text" ||
            !/^\d{8,15}$/.test(from)
          )
            continue;
          const age = time - Number(msg.timestamp) * 1000;
          if (!Number.isFinite(age) || age < -60000 || age > 3600000) continue;
          const raw = msg.text.body.trim();
          const input = raw.toLowerCase();
          if (paused.has(from) && !["menu", "parar", "sair"].includes(input))
            continue;
          const human = /^(2|humano|atendente)$/.test(input);
          const contact = "https://wa.me/" + config.HUMAN_PHONE;
          seen.set(id, time + 3660000);
          try {
            if (human) orders.stop(from);
            const status = await orders.query(
              from,
              raw,
              Number(msg.timestamp) * 1000,
            );
            const options = new Map([
              ["1", "pedido"],
              ["status", "pedido"],
              ["3", "entrega"],
              ["4", "retirada"],
              ["5", "faq"],
            ]);
            const answers = new Map([
              [
                "pedido",
                "Envie o link de acompanhamento recebido ao fazer seu pedido." +
                  (config.NOTIFICATIONS === "1"
                    ? " Para receber atualizações, envie AVISAR seguido do link. Cancele com PARAR."
                    : ""),
              ],
              ["entrega", config.DELIVERY_INFO],
              ["retirada", config.PICKUP_INFO],
              ["faq", config.FAQ_TEXT],
              ["horário", config.STORE_HOURS || config.OPEN_HOURS],
            ]);
            const greeting = [
              config.WELCOME_TEXT ||
                "Olá! Boas-vindas a " + config.STORE_NAME + "!",
              openNow(config.OPEN_HOURS, time) === false
                ? config.CLOSED_TEXT ||
                  "Estamos fora do horário de atendimento."
                : "",
              config.STORE_HOURS || config.OPEN_HOURS,
              "Cardápio e pedidos — " + config.MENU_URL,
              "1 · Acompanhar pedido\n2 · Falar com a equipe\n3 · Entrega\n4 · Retirada\n5 · Dúvidas frequentes",
            ]
              .filter(Boolean)
              .join("\n");
            const intent = options.get(input) ?? input;
            const reply =
              status ??
              (human
                ? "Fale com a equipe em " +
                  contact +
                  ". Para voltar, envie MENU."
                : answers.has(intent)
                  ? answers.get(intent) || "Consulte a equipe em " + contact
                  : greeting);
            await send(from, reply);
            journal?.record(id, time);
            if (human) paused.set(from, time + 3600000);
            else if (input === "menu") paused.delete(from);
          } catch (error) {
            seen.delete(id);
            throw error;
          }
        }
      }
  };
}

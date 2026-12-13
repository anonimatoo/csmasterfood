import { createHmac, timingSafeEqual } from "node:crypto";

export function signed(raw, signature, secret) {
  if (!secret || !/^sha256=[a-f0-9]{64}$/.test(signature ?? "")) return false;
  return timingSafeEqual(
    createHmac("sha256", secret).update(raw).digest(),
    Buffer.from(signature.slice(7), "hex"),
  );
}

export function service(config, send, now = Date.now) {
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
            msg.type !== "text" ||
            !/^\d{8,15}$/.test(from)
          )
            continue;
          const age = time - Number(msg.timestamp) * 1000;
          if (!Number.isFinite(age) || age < -60000 || age > 3600000) continue;
          const input = msg.text.body.trim().toLowerCase();
          if (paused.has(from) && input !== "menu") continue;
          const human = /^(2|humano|atendente)$/.test(input);
          const contact = "https://wa.me/" + config.HUMAN_PHONE;
          const reply = human
            ? "Fale com a equipe em " + contact + ". Para voltar, envie MENU."
            : /^(1|pedido|status)$/.test(input)
              ? "Use o link de acompanhamento do pedido ou consulte a equipe em " +
                contact
              : [
                  config.WELCOME_TEXT ||
                    "Olá! Boas-vindas a " + config.STORE_NAME + "!",
                  config.STORE_HOURS,
                  "Cardápio e pedidos — " + config.MENU_URL,
                  "1 · Acompanhar pedido\n2 · Falar com a equipe",
                ]
                  .filter(Boolean)
                  .join("\n");
          seen.set(id, time + 3660000);
          try {
            await send(from, reply);
            if (human) paused.set(from, time + 3600000);
            else paused.delete(from);
          } catch (error) {
            seen.delete(id);
            throw error;
          }
        }
      }
  };
}

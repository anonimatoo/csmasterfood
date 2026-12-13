const states = new Map(
  Object.entries({
    received: "Recebido pela loja",
    accepted: "Aceito pela loja",
    preparing: "Em preparo",
    ready: "Pronto",
    completed: "Concluído",
    rejected: "Recusado",
    expired: "Expirado",
    cancelled: "Cancelado",
  }),
);
const terminal = new Set(["completed", "rejected", "expired", "cancelled"]);

export function openNow(hours, time) {
  if (!hours) return null;
  const match = /^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/.exec(
    hours,
  );
  if (!match) throw Error("Use HH:MM-HH:MM em OPEN_HOURS.");
  const current = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(time);
  const [start, end] = hours.split("-");
  return start < end
    ? current >= start && current < end
    : current >= start || current < end;
}

export function tracking(config, send, now = Date.now, request = fetch) {
  const active = new Map();
  let running = false;
  async function lookup(token) {
    const url = new URL("/api/v1/orders/" + token, config.MENU_URL);
    const response = await request(url, {
      signal: AbortSignal.timeout(5000),
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) throw Error("unavailable");
    const data = await response.json();
    if (data.connected !== true || !states.has(data.status))
      throw Error("unavailable");
    const text =
      states.get(data.status) +
      (data.payment_confirmed === true ? " · Pagamento confirmado" : "");
    return { text, done: terminal.has(data.status) };
  }
  return {
    stop(from) {
      active.delete(from);
    },
    get count() {
      return active.size;
    },
    async query(from, input, timestamp) {
      if (/^(parar|sair)$/i.test(input)) {
        active.delete(from);
        return "Avisos interrompidos.";
      }
      const parts = /^(?:(avisar|pedido)\s+)?(https:\/\/\S+)$/i.exec(input);
      if (!parts) return null;
      let url;
      try {
        url = new URL(parts[2]);
      } catch {
        return "Link inválido.";
      }
      const token = /^\/o\/([A-Za-z0-9_-]{22})\/?$/.exec(url.pathname)?.[1];
      if (
        !token ||
        url.origin !== new URL(config.MENU_URL).origin ||
        url.username ||
        url.password
      )
        return "Envie o link de acompanhamento desta loja.";
      const subscribe =
        parts[1]?.toLowerCase() === "avisar" && config.NOTIFICATIONS === "1";
      try {
        const result = await lookup(token);
        if (subscribe && !result.done) {
          active.set(from, {
            token,
            last: result.text,
            until: timestamp + 23 * 3600000,
          });
          return (
            result.text +
            " · Avisos ativos por até 23 horas. Envie PARAR para cancelar."
          );
        }
        return result.text;
      } catch {
        return "Não foi possível confirmar a situação. Confira seu link ou fale com a equipe.";
      }
    },
    async poll() {
      if (running) return;
      running = true;
      try {
        for (const [from, item] of active) {
          if (now() >= item.until || config.NOTIFICATIONS !== "1") {
            active.delete(from);
            continue;
          }
          try {
            const result = await lookup(item.token);
            if (
              active.get(from) !== item ||
              now() >= item.until ||
              config.NOTIFICATIONS !== "1"
            )
              continue;
            if (result.text !== item.last) {
              await send(
                from,
                "Atualização do pedido · " +
                  result.text +
                  "\nEnvie PARAR para cancelar.",
              );
              item.last = result.text;
            }
            if (result.done) active.delete(from);
          } catch {
            /* Retry only inside the opt-in window. */
          }
        }
      } finally {
        running = false;
      }
    },
  };
}

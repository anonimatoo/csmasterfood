import { test } from "node:test";
import assert from "node:assert/strict";
import { openNow, tracking } from "./tracking.mjs";

test("horário de São Paulo com virada de dia e fechamento exclusivo", () => {
  assert.equal(openNow("18:00-02:00", Date.parse("2026-01-02T04:00Z")), true);
  assert.equal(openNow("18:00-02:00", Date.parse("2026-01-02T05:00Z")), false);
  assert.throws(() => openNow("25:00-30:00", 0));
});
test("origem fixa, token sensível a maiúsculas, consentimento, repetição e saída", async () => {
  let t = 0,
    status = "accepted",
    count = 0;
  const out = [];
  const link = "https://loja.example/o/AbCdEfGhIjKlMnOpQrStUv";
  const orders = tracking(
    { MENU_URL: "https://loja.example", NOTIFICATIONS: "1" },
    async (_, s) => out.push(s),
    () => t,
    async (url) => {
      count++;
      assert.equal(url.href, link.replace("/o/", "/api/v1/orders/"));
      return Response.json({
        connected: true,
        status,
        payment_confirmed: true,
      });
    },
  );
  await orders.query("A", link.replace("loja", "outra"), t);
  assert.equal(count, 0);
  assert.match(await orders.query("A", link, t), /confirmado/);
  assert.equal(orders.count, 0);
  await orders.query("A", "AVISAR " + link, t);
  status = "preparing";
  await orders.poll();
  await orders.poll();
  assert.equal(out.length, 1);
  await orders.query("A", "PARAR", t);
  status = "ready";
  await orders.poll();
  assert.equal(out.length, 1);
  await orders.query("A", "AVISAR " + link, t);
  t = 24 * 3600000;
  status = "completed";
  await orders.poll();
  assert.equal(out.length, 1);
  assert.equal(orders.count, 0);
});

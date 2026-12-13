import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { signed, service } from "./flow.mjs";

const cfg = {
  WHATSAPP_PHONE_NUMBER_ID: "42",
  STORE_NAME: "Loja",
  MENU_URL: "https://example.org/menu",
  HUMAN_PHONE: "551100000000",
};
const event = (id, body = "oi", phone = "42") => ({
  object: "whatsapp_business_account",
  entry: [
    {
      changes: [
        {
          field: "messages",
          value: {
            metadata: { phone_number_id: phone },
            messages: [
              {
                id,
                type: "text",
                text: { body },
                timestamp: 100,
                from: "5511999999999",
              },
            ],
          },
        },
      ],
    },
  ],
});
test("assinatura cobre os bytes originais", () => {
  const mac =
    "sha256=" + createHmac("sha256", "teste").update("abc").digest("hex");
  assert.ok(signed("abc", mac, "teste"));
  assert.ok(!signed("xyz", mac, "teste"));
  assert.ok(!signed("abc", undefined, "teste"));
});
test("isola loja e evita reenvio simultâneo", async () => {
  const sent = [];
  const run = service(
    cfg,
    async (_, body) => sent.push(body),
    () => 100000,
  );
  await run(event("1", "oi", "43"));
  assert.equal(sent.length, 0);
  await Promise.all([run(event("1")), run(event("1"))]);
  assert.equal(sent.length, 1);
  assert.ok(sent[0].includes(cfg.MENU_URL));
});
test("pausa até MENU", async () => {
  const sent = [];
  const run = service(
    cfg,
    async (_, body) => sent.push(body),
    () => 100000,
  );
  await run(event("1", "2"));
  await run(event("2"));
  assert.equal(sent.length, 1);
  assert.ok(sent[0].includes(cfg.HUMAN_PHONE));
  await run(event("3", "MENU"));
  assert.equal(sent.length, 2);
});
test("nova tentativa após erro de envio", async () => {
  let calls = 0;
  const run = service(
    cfg,
    async () => {
      if (!calls++) throw Error("offline");
    },
    () => 100000,
  );
  await assert.rejects(run(event("1")));
  await run(event("1"));
  assert.equal(calls, 2);
});

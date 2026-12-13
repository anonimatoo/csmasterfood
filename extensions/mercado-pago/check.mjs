import { MercadoPagoConfig, Payment } from "mercadopago";
import { env } from "node:process";

const token = env.MERCADO_PAGO_ACCESS_TOKEN;
const id = env.MERCADO_PAGO_PAYMENT_ID;
const ref = env.MERCADO_PAGO_EXTERNAL_REFERENCE;
const cents = env.MERCADO_PAGO_AMOUNT_CENTS;
const collector = env.MERCADO_PAGO_COLLECTOR_ID;
if (
  !token?.startsWith("TEST-") ||
  !ref ||
  ![id, cents, collector].every((value) => /^[1-9]\d*$/.test(value ?? ""))
) {
  console.error(
    "Informe credencial de teste, pagamento, referência, centavos e recebedor.",
  );
  process.exit(2);
}
try {
  const client = new MercadoPagoConfig({
    accessToken: token,
    options: { timeout: 8000 },
  });
  const payment = await new Payment(client).get({ id });
  const amount = /^(\d+)(?:\.(\d{1,2}))?$/.exec(
    String(payment.transaction_amount),
  );
  if (
    !amount ||
    payment.live_mode !== false ||
    payment.currency_id !== "BRL" ||
    String(payment.id) !== id ||
    String(payment.collector_id) !== collector ||
    payment.external_reference !== ref ||
    BigInt(amount[1] + (amount[2] ?? "").padEnd(2, "0")) !== BigInt(cents)
  ) {
    throw new Error("mismatch");
  }
  if (payment.status !== "approved") {
    console.error("Pagamento de teste sem aprovação.");
    process.exitCode = 3;
  } else {
    console.log(
      "Pagamento de teste aprovado e conferido. Nenhuma venda foi alterada.",
    );
  }
} catch {
  console.error(
    "Consulta indisponível ou dados divergentes. Verifique a conta de teste.",
  );
  process.exitCode = 1;
}

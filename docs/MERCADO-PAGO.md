# Conferência de pagamento em sandbox

Use uma aplicação de teste por estabelecimento. Em extensions/mercado-pago execute `npm ci --ignore-scripts`. Configure no ambiente do processo as variáveis MERCADO_PAGO_ACCESS_TOKEN (prefixo TEST-), MERCADO_PAGO_PAYMENT_ID, MERCADO_PAGO_COLLECTOR_ID, MERCADO_PAGO_EXTERNAL_REFERENCE e MERCADO_PAGO_AMOUNT_CENTS. Use valores esperados de fonte confiável. Para R$ 10,25 informe 1025.

Execute `npm run check`. Código 0 indica aprovação em BRL com todos os dados coincidentes. Código 1 indica divergência ou falha de consulta, 2 indica configuração inválida e 3 indica falta de aprovação. O utilitário não cria cobranças nem altera pedidos.

A chave pública e o segredo de webhook estão reservados no exemplo para integração posterior. Não são lidos pelo utilitário. O adaptador do FloCafe permanece bloqueado por provider_unverified. Antes de ativar, validar Checkout Pro, Pix, cartões, assinatura sobre identificador e requisição, data, duplicação, credenciais por loja, estorno, expiração e reprocessamento. O retorno do navegador não comprova pagamento. Conferir tarifas e liquidação no contrato da conta.

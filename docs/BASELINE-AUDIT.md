# CS Master Food — auditoria de referência

O repositório público anonimatoo/csmasterfood estava vazio. A referência upstream aponta para FreeOpenSourcePOS/FloCafe, com envio desativado localmente. A versão 3.17.5 (c10c5dcc25354580d841a3330b8899a58a7ded70, 1.757 commits) inclui correções de recarga do KDS, segurança de chaves e impressão posteriores à 3.17.0 (4cd679f6286a34d05afc32c321c2b0dfad3be7cf). A comparação envolve 567 arquivos. Ambas constam como releases estáveis.

O Electron inicia a API Express em 3001, KDS em 3002 e atendimento em 3003. O aplicativo Next.js e React em frontend usa Zustand. O banco local SQLite usa better-sqlite3 e migrações em main/db.ts e main/db-extra-migrations.ts. O gateway público é separado. Não expor essas três portas à internet. A extensão deve usar contratos existentes de provedores, eventos e integração, sem escrita externa direta no banco.

## Matriz de preservação

Os caminhos de rotas são relativos a main/routes. A coluna de teste indica a suíte disponível, sem inferir aprovação.

|Recurso e situação observada|Código e dependências|Intervenção e preservação|Teste original|Validação adicional|
|---|---|---|---|---|
|Login e equipe com JWT, bcrypt e permissões|auth.ts, staff.ts, authorization.ts|Manter controle por ação|staff-authz|Revogação por função|
|Clientes com autenticação|customers.ts, customer-profile.ts|Vincular consultas a identidade verificada|customer-auth|Isolamento entre clientes|
|PDV, itens e adicionais locais|orders.ts, order-items.ts, main/services/orders.ts|Manter cálculo no servidor|orders-authz|Carrinho BRL com adicionais|
|Mesas e salão|tables.ts, SQLite|Preservar IDs|tables-string-ids|Transferência simultânea|
|Estoque e receitas|inventory.ts, recipes.ts|Manter lançamentos|inventory-ledger|Estorno com insumos|
|Caixa e relatórios|cash-sessions.ts, reports.ts|Conciliar com pagamentos existentes|reports-insights|Virada do dia em São Paulo|
|Menu e pedidos remotos|main/services/gateway/menu.ts, quote.ts, gateway/src/public.ts|Preservar cotação e conector|gateway|Queda e retomada|
|Pagamentos automatizados|online-payments.ts, main/services/online-payments/adapters/regional.ts|Manter Checkout Pro, busca e estorno|online-payment-adapters|Pix e cartão em sandbox|
|Webhooks com fila em disco|gateway/src/webhooks.ts, main/services/online-payments/lifecycle.ts|Validar assinatura e reconciliação|online-payments-lifecycle|Reentrega após reinício|
|Cozinha e eventos|main/kds-server.ts, main/services/order-events.ts|Preservar roteamento|kds-integration|Pedido pago único|
|ESC/POS e modelos|main/printers, main/print|Manter fila e drivers|printer|Papel 58 e 80 mm|
|WhatsApp existente via Baileys|main/services/whatsapp.ts|Isolar Cloud API em serviço opcional|whatsapp-service|Consentimento e transferência humana|
|API de integração|integration-api.ts, integrations.ts|Respeitar permissões|gateway|Chave revogada e limites|

## Referência reproduzível

Linux, Node 24.22.3. Executar npm ci na raiz e em frontend. Nesta medição a instalação inicial usou --ignore-scripts e instalação separada do Electron após falha de download. npm run build compilou o backend. npm test iniciou em árvore original isolada. Os testes online-payments, online-payment-adapters, online-payments-lifecycle, gateway e whatsapp-service passaram em execuções individuais. Não há evidência de transação real.

O npm audit inicial apontou tar (alta) e protobufjs (moderada) na raiz e nenhum alerta em frontend e gateway. Repetir antes de distribuir. A auditoria é parcial e não certifica segurança.

O empacotamento usa electron-builder e os workflows em .github/workflows. Antes de distribuir, isolar identificadores, dados, telemetria e canais de atualização do original (main/update-channel.ts e main/update-ipc.ts), assinar pacotes e testar migração e restauração. Venda local deve continuar sem rede. Checkout, webhooks e WhatsApp exigem conexão.

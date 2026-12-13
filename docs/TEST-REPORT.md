# Relatório técnico de validação parcial

## Origem e alterações

A base preservada em main e upstream-original é o FloCafe 3.17.5, commit c10c5dcc25354580d841a3330b8899a58a7ded70. O trabalho está em develop, integrado por avanços diretos das branches feature/branding, feature/interface, feature/mercado-pago, feature/whatsapp-bot e feature/release. Não foi criada uma PR de lançamento. Consulte a [comparação completa](https://github.com/anonimatoo/csmasterfood/compare/upstream-original...develop) para os arquivos e commits.

A [captura do login](cs-master-food/login.png) foi feita no Chromium com a exportação estática em 1280 × 800, sem sessão autenticada. O cadastro e a operação real de loja não foram homologados.

## Evidências locais

Na base original, passaram 8 de 8 comandos individuais. Foram executados online-payments, online-payment-adapters, online-payments-lifecycle, gateway, whatsapp-service, printer, orders-authz e offline-mode. O primeiro npm test parou no download de Electron. Após instalação, a execução geral ficou sem progresso na conexão de teste de offline-mode com proxy de ambiente e foi interrompida. A execução isolada sem esse parâmetro passou em 68 de 68 verificações. Não há resultado integral da suíte.

Na versão personalizada, 14 de 14 comandos individuais terminaram com código zero. Foram repetidos os oito acima e acrescentados secure-network-windows, kds-integration, reports-insights, inventory-ledger, integration-payments e backup. Reproduza com npm run test seguido de dois-pontos e o nome da suíte, por exemplo `npm run test:gateway`. O teste original de rede Windows precisou de ajuste após a retirada do identificador APPX do editor anterior. Ele agora exige o destino NSIS e a regra de rede própria.

Em extensions/whatsapp, 4 testes passaram e nenhum falhou. Cobrem assinatura, identificação da loja e repetição concorrente, pausa humana e nova tentativa. O servidor local devolveu o desafio de verificação e recusou POST sem assinatura com HTTP 403. O utilitário de pagamento recusou ausência de configuração com código 2. Não houve envio real de mensagens nem cobrança.

O backend TypeScript e a exportação Next.js para desktop compilaram. O AppImage Linux x64 gerado localmente tem SHA-256 4f92d4b334934a604cd827bd6ec33460435798b312c60588b9b5bbd5f5305394. O valor se aplica somente ao binário local. O arquivo app-update.yml aponta para anonimatoo/csmasterfood.

## Dependências e empacotamento

Foram atualizados protobufjs e tar na raiz, sharp e file-type na extensão WhatsApp. A auditoria npm dos cinco projetos terminou sem alertas conhecidos nos arquivos consultados. Isso não certifica segurança ou compatibilidade jurídica. A atualização de tar mostrou incompatibilidade com a extração pelo node-gyp. O processo passou a usar os módulos SQLite pré-compilados fornecidos na dependência e a instalação explícita do Electron. A consulta SQLite em memória passou. O primeiro fluxo Windows falhou na instalação automática de dependências nativas. A execução revisada inclui o teste de ciclo de pagamentos.

Atenção à [licença GPLv3 presente no pacote](LICENSING.md). Artefatos de validação não são versões comerciais assinadas. Verifique o [checklist](RELEASE-CHECKLIST.md) antes de distribuir.

## Artefatos temporários do GitHub Actions

Retenção configurada para sete dias. O GitHub pode exigir login para downloads. Os resumos SHA-256 abaixo identificam os arquivos compactados publicados pelo Actions.

|Plataforma|Artefato|SHA-256|
|---|---|---|
|Windows x64 NSIS|[CS-Master-Food-Setup.exe em ZIP](https://github.com/anonimatoo/csmasterfood/actions/runs/49050005893/artifacts/16649620238)|26b1b9f900ad25214f3e231f5e43395502f8404cddd55cec37162f1bc3b38750|
|Linux x64|[AppImage em ZIP](https://github.com/anonimatoo/csmasterfood/actions/runs/49050042981/artifacts/16648768682)|25abe2fc7190040aa6bf51410348c3fae78fbc688f31234509bbd6ddf30e4b6d|

Os artefatos foram gerados antes da revisão final dos avisos de terceiros. Não redistribuir. Conferir os [logs Windows](https://github.com/anonimatoo/csmasterfood/actions/runs/49050005893) e [Linux](https://github.com/anonimatoo/csmasterfood/actions/runs/49050042981). A geração dos pacotes não valida sua instalação em máquinas de clientes.

# Distribuição comercial

A licença MIT do FloCafe permite alteração e venda com preservação do aviso e texto integral. Não concede exclusividade sobre o original. Incluir LICENSE, os avisos do Electron e LICENSES.chromium.html nos instaladores e conferir o conteúdo de cada pacote final.

Os arquivos de dependências incluem binários sharp/libvips sob LGPL-3.0-or-later. Identificar os binários efetivamente distribuídos por plataforma, incluir licenças e disponibilizar código correspondente e condições de substituição aplicáveis. A revisão jurídica e o inventário final permanecem pendentes.

O repositório codigoencasa/builderbot indica MIT, enquanto @builderbot/bot e @builderbot/provider-meta 1.6.0 declaram ISC no registro. Ambos os pacotes trazem LICENSE.md com texto MIT. Preservar os avisos e esclarecer a divergência antes da distribuição. O repositório mercadopago/sdk-nodejs indica MIT. A versão consultada no npm foi 3.7.0. O adaptador original usa a API HTTP diretamente. Licenças de software não substituem os termos comerciais, tarifas e regras de consentimento da Meta e do Mercado Pago.

## Bloqueio para distribuição proprietária

O [inventário dos arquivos de dependências](cs-master-food/dependencias.tsv) contém 1.200 entradas por projeto, versão e grupo, inclusive opcionais e ferramentas. As duas entradas sem campo de licença foram verificadas nos pacotes instalados. mercadopago 3.7.0 inclui texto MIT e async 0.2.10 inclui a permissão MIT de Caolan McMahon.

A cadeia original @whiskeysockets/baileys 7.0.1 → libsignal 6.0.0 inclui GPLv3. A presença foi confirmada no app.asar do Linux com @electron/asar. Desligar o WhatsApp legado nas configurações não exclui a biblioteca. O serviço externo da Meta não depende desse conector.

Não distribuir como produto fechado sem parecer sobre as obrigações da obra combinada. A GPL permite comércio. Avaliar a entrega do código correspondente, scripts de compilação, licenças e demais obrigações ou obter autorização para uma edição separada sem o conector legado. Essa remoção alteraria uma função original e não foi realizada. A referência preservada no GitHub não equivale a uma auditoria de conformidade do instalador.

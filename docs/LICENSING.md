# Distribuição comercial

A licença MIT do FloCafe permite alteração e venda com preservação do aviso e texto integral. Não concede exclusividade sobre o original. Incluir LICENSE, os avisos do Electron e LICENSES.chromium.html nos instaladores e conferir o conteúdo de cada pacote final.

Os arquivos de dependências incluem binários sharp/libvips sob LGPL-3.0-or-later. Identificar os binários efetivamente distribuídos por plataforma, incluir licenças e disponibilizar código correspondente e condições de substituição aplicáveis. A revisão jurídica e o inventário final permanecem pendentes.

O repositório codigoencasa/builderbot indica MIT, enquanto @builderbot/bot e @builderbot/provider-meta 1.6.0 declaram ISC no registro. Ambos os pacotes trazem LICENSE.md com texto MIT. Preservar os avisos e esclarecer a divergência antes da distribuição. O repositório mercadopago/sdk-nodejs indica MIT. A versão consultada no npm foi 3.7.0. O adaptador original usa a API HTTP diretamente. Licenças de software não substituem os termos comerciais, tarifas e regras de consentimento da Meta e do Mercado Pago.

## Bloqueio para distribuição proprietária

O [inventário dos arquivos de dependências](cs-master-food/dependencias.tsv) contém 1.200 entradas por projeto, versão e grupo, inclusive opcionais e ferramentas. As duas entradas sem campo de licença foram verificadas nos pacotes instalados. mercadopago 3.7.0 inclui texto MIT e async 0.2.10 inclui a permissão MIT de Caolan McMahon.

A cadeia original @whiskeysockets/baileys 7.0.1 → libsignal 6.0.0 inclui GPLv3. A presença foi confirmada no app.asar do Linux com @electron/asar. Desligar o WhatsApp legado nas configurações não exclui a biblioteca. O serviço externo da Meta não depende desse conector.

Não distribuir como produto fechado sem parecer sobre as obrigações da obra combinada. A GPL permite comércio. Avaliar a entrega do código correspondente, scripts de compilação, licenças e demais obrigações ou obter autorização para uma edição separada sem o conector legado. Essa remoção alteraria uma função original e não foi realizada. A referência preservada no GitHub não equivale a uma auditoria de conformidade do instalador.

## Fase 2 — análise de substituição

A dependência direta @whiskeysockets/baileys 7.0.1 carrega [WhiskeySockets/libsignal-node](https://github.com/WhiskeySockets/libsignal-node) 6.0.0 transitivamente. O pacote declara GPL-3.0 e inclui a GNU GPL versão 3. Não presumir autorização para relicenciamento. A carga dinâmica de main/baileys-loader.cjs por main/services/whatsapp.ts atende ao vínculo de dispositivo, sessão e mensagens do conector legado. O código está nos módulos de execução e no app.asar examinado, inclusive quando a preferência está desligada.

A API oficial Cloud via BuilderBot delega o protocolo à Meta. O SDK e o serviço independente não são substitutos binários da criptografia, da sessão local ou do pareamento. Não foi identificada implementação MIT, BSD, ISC ou Apache 2.0 intercambiável com essa API do Baileys. Uma biblioteca de criptografia genérica não implementa o protocolo completo. Migrar para Cloud requer conta Business, número autorizado e troca do fluxo de autenticação. Para preservar o comportamento atual mantivemos o conector e os avisos. Separar processos por si só não determina o enquadramento jurídico.

Antes de entregar binários a terceiros, revisar com assessoria a abrangência da GPLv3, as permissões de modificação e redistribuição, o fornecimento do código-fonte correspondente da versão exata com scripts e, quando aplicável, informações de instalação. Os artefatos temporários também exigem atenção. Não exigir restrições adicionais incompatíveis. Opções para decisão do titular incluem manter distribuição compatível com GPL, obter licença alternativa dos titulares ou autorizar edição sem o conector legado e testar a migração.

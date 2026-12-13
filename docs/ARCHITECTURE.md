# Arquitetura e limites

O Electron serve o frontend exportado e coordena a API e o SQLite. O servidor local continua responsável pelos preços, impostos, autorização, gravação e emissão para cozinha. As rotas e dependências constam na [matriz de referência](BASELINE-AUDIT.md).

O gateway encaminha solicitações ao conector da loja. O adaptador Mercado Pago usa a API HTTP. O utilitário de conferência com SDK é separado e somente lê transações. O serviço BuilderBot recebe texto assinado e encaminha ao cardápio por URL. Nenhum dos processos auxiliares abre o SQLite.

A identificação do aplicativo, diretório Linux e regra de rede Windows foram separados para evitar colisões com o FloCafe. A troca de banco entre produtos não ocorre automaticamente. O núcleo de pedidos, estoque, cozinha, caixa e impressão permanece na base original.

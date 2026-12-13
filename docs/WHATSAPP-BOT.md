# Atendimento com WhatsApp Cloud API

Use uma instância por loja. Em extensions/whatsapp execute `npm ci --ignore-scripts` e `npm test`. Defina WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_VERIFY_TOKEN e WHATSAPP_APP_SECRET em um gerenciador de segredos. Informe em WHATSAPP_GRAPH_VERSION uma versão habilitada pela Meta no formato vNN.N. Configure STORE_NAME, MENU_URL com HTTPS e HUMAN_PHONE com DDI e apenas dígitos. STORE_HOURS e WELCOME_TEXT são opcionais.

Execute `npm start`. Encaminhe apenas /webhook por proxy HTTPS para 127.0.0.1 na porta 3105. Preserve o corpo bruto e X-Hub-Signature-256, limite tráfego e omita parâmetros e corpos dos logs. Cadastre a URL e o token de verificação no painel Meta e assine messages. Desative o serviço para interromper o bot. Não vincule o mesmo número ao conector legado durante os testes.

Envie uma saudação para obter o cardápio. A opção 1 orienta a usar o link de acompanhamento já recebido. A opção 2 abre contato com a equipe e pausa respostas por uma hora ou até MENU. O horário é informativo. A deduplicação em memória não sobrevive a reinícios. Não há acesso direto ao pedido, fila persistente, transferência de histórico ou avisos proativos. Estes exigem vínculo seguro com o cliente, consentimento e modelos aprovados quando aplicável. Confira preços da Meta e custos de hospedagem, domínio e suporte.

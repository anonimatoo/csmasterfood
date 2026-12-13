# Diagnóstico

|Sintoma|Ação|
|---|---|
|API indisponível|Verifique o processo e conflitos nas portas 3001 a 3003. Não encerre outros serviços sem identificá-los.|
|Banco indisponível|Preserve os arquivos e valide espaço livre, permissões e binário nativo. Não crie banco vazio para substituir um arquivo com falha.|
|Pagamento indisponível|Confira a loja, a referência e o ambiente. O bloqueio provider_unverified exige homologação.|
|Webhook recusado|Confira o segredo da aplicação, corpo bruto e cabeçalhos. Não desative a assinatura.|
|Bot silencioso|Confira número da loja, horário da mensagem, pausa humana e proxy. Tente MENU.|
|Comanda ausente|Confira estação, roteamento, papel e fila antes de reimprimir.|

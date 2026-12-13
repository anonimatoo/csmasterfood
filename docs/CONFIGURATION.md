# Configuração de uma loja

No assistente inicial, cadastre o estabelecimento e um responsável com senha exclusiva. Confira país Brasil, moeda BRL, idioma português e fuso America/Sao_Paulo antes de registrar movimentos. O idioma da interface não determina moeda, tributos ou data de fechamento. Valide o enquadramento com o contador.

Configure mesas, serviço de balcão ou entrega e estações de cozinha conforme a operação. Crie usuários distintos para caixa, salão e cozinha. Teste a recusa de estornos sem autorização.

O gateway exige domínio, HTTPS e vínculo do estabelecimento com o conector local. Consulte [o guia original](../gateway/README.md). Teste o endereço público em outra rede antes de usá-lo no bot. Bloqueie acesso público às portas locais do PDV.

O arquivo .env.example é um inventário. Injete somente as variáveis de cada extensão no processo correspondente. Não distribua credenciais junto do instalador.

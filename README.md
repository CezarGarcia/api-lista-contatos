# API Lista de Contatos

API REST para gerenciar uma lista de contatos (nome e telefone), feita com Node.js, Express, TypeScript e MySQL.

## Como rodar

Requisitos: Node.js 20+ e MySQL 8 (ou Docker).

**1. Instale as dependências**

```bash
npm install
```

**2. Crie o arquivo `.env`**

```bash
cp .env.example .env
```

Ajuste `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME` com os dados do seu MySQL.

Se preferir usar Docker, mantenha os valores do exemplo e suba o banco com:

```bash
docker compose up -d
```

**3. Crie o banco e a tabela**

```bash
npm run db:setup
```

**4. Inicie a API**

```bash
npm run dev
```

A API fica disponível em `http://localhost:3000`.

## Rotas

| Método   | Rota            | Descrição           | Sucesso |
| -------- | --------------- | ------------------- | ------- |
| `POST`   | `/contatos`     | Adiciona um contato | `201`   |
| `GET`    | `/contatos`     | Lista os contatos   | `200`   |
| `PATCH`  | `/contatos/:id` | Atualiza um contato | `200`   |
| `DELETE` | `/contatos/:id` | Exclui um contato   | `204`   |

Exemplo:

```bash
curl -X POST http://localhost:3000/contatos \
  -H "Content-Type: application/json" \
  -d '{"nome": "Maria Silva", "telefone": "(11) 91234-5678"}'
```

```json
{ "id": 1, "nome": "Maria Silva", "telefone": "11912345678" }
```

## Validações

- **Nome:** mínimo de duas palavras, cada uma com pelo menos 3 letras.
- **Telefone:** DDD + 8 ou 9 dígitos, com ou sem máscara.

Dados inválidos retornam `400` com o campo e o motivo. Contato inexistente retorna `404`.

## Observações

- O `PATCH` aceita `nome`, `telefone` ou ambos.
- O `DELETE` responde `204` sem corpo, pois esse status não permite conteúdo na resposta.

## Testes

```bash
npm test
```

Os testes usam um repositório em memória e não precisam do MySQL.

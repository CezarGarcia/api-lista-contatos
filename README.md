# API Lista de Contatos

API REST para gerenciar uma lista de contatos (nome e telefone), construída com Node.js, Express e MySQL.

## Tecnologias

- [Node.js](https://nodejs.org/) 20+ e [TypeScript](https://www.typescriptlang.org/)
- [Express 5](https://expressjs.com/)
- [MySQL 8](https://www.mysql.com/) com [mysql2](https://github.com/sidorares/node-mysql2)
- [Zod](https://zod.dev/) para validação
- [Vitest](https://vitest.dev/) e [Supertest](https://github.com/ladjs/supertest) para testes
- ESLint e Prettier

## Como rodar o projeto

### 1. Instale as dependências

```bash
git clone https://github.com/CezarGarcia/api-lista-contatos.git
cd api-lista-contatos
npm install
```

### 2. Configure as variáveis de ambiente

Crie o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

| Variável      | Descrição                          | Exemplo          |
| ------------- | ---------------------------------- | ---------------- |
| `PORT`        | Porta em que a API fica disponível | `3000`           |
| `DB_HOST`     | Endereço do servidor MySQL         | `localhost`      |
| `DB_PORT`     | Porta do servidor MySQL            | `3306`           |
| `DB_USER`     | Usuário do MySQL                   | `root`           |
| `DB_PASSWORD` | Senha do usuário                   | `root`           |
| `DB_NAME`     | Nome do banco de dados             | `lista_contatos` |

### 3. Conecte o banco de dados MySQL

Escolha uma das opções.

**Opção A: MySQL com Docker**

O `docker-compose.yml` usa os valores do `.env` para subir um MySQL 8 já configurado:

```bash
docker compose up -d
```

**Opção B: MySQL instalado na máquina**

Ajuste `DB_HOST`, `DB_PORT`, `DB_USER` e `DB_PASSWORD` no `.env` com os dados da sua instalação. O usuário precisa ter permissão para criar bancos de dados.

**Em ambas as opções**, crie o banco e a tabela com:

```bash
npm run db:setup
```

O comando cria o banco definido em `DB_NAME` e a tabela `contatos` (script em [`src/database/schema.sql`](src/database/schema.sql)). Ele pode ser executado mais de uma vez sem apagar dados.

### 4. Inicie a API

```bash
npm run dev
```

A API fica disponível em `http://localhost:3000`.

Para rodar a versão compilada:

```bash
npm run build
npm start
```

## Rotas

| Método   | Rota            | Descrição           | Sucesso |
| -------- | --------------- | ------------------- | ------- |
| `POST`   | `/contatos`     | Adiciona um contato | `201`   |
| `GET`    | `/contatos`     | Lista os contatos   | `200`   |
| `PATCH`  | `/contatos/:id` | Atualiza um contato | `200`   |
| `DELETE` | `/contatos/:id` | Exclui um contato   | `204`   |

### POST /contatos

```bash
curl -X POST http://localhost:3000/contatos \
  -H "Content-Type: application/json" \
  -d '{"nome": "Maria Silva", "telefone": "(11) 91234-5678"}'
```

```json
{ "id": 1, "nome": "Maria Silva", "telefone": "11912345678" }
```

### GET /contatos

```bash
curl http://localhost:3000/contatos
```

```json
[{ "id": 1, "nome": "Maria Silva", "telefone": "11912345678" }]
```

### PATCH /contatos/:id

Aceita `nome`, `telefone` ou ambos. Os campos não enviados permanecem como estão.

```bash
curl -X PATCH http://localhost:3000/contatos/1 \
  -H "Content-Type: application/json" \
  -d '{"telefone": "11999998888"}'
```

```json
{ "id": 1, "nome": "Maria Silva", "telefone": "11999998888" }
```

### DELETE /contatos/:id

```bash
curl -i -X DELETE http://localhost:3000/contatos/1
```

Responde `204 No Content`, sem corpo.

## Validações

| Campo      | Regra                                                                                |
| ---------- | ------------------------------------------------------------------------------------ |
| `nome`     | Mínimo de duas palavras, cada uma com pelo menos 3 letras. Máximo de 100 caracteres. |
| `telefone` | DDD + 8 ou 9 dígitos, com ou sem máscara. É armazenado apenas com os dígitos.        |
| `id`       | Número inteiro positivo.                                                             |

### Respostas de erro

| Status | Quando                                             |
| ------ | -------------------------------------------------- |
| `400`  | Dados, `id` ou JSON inválidos                      |
| `404`  | Contato ou rota não encontrados                    |
| `500`  | Falha inesperada (os detalhes ficam apenas no log) |

Erros de validação informam o campo e o motivo:

```json
{
  "mensagem": "Dados inválidos",
  "erros": [{ "campo": "nome", "mensagem": "O nome deve ter no mínimo duas palavras" }]
}
```

## Testes

Os testes não dependem do MySQL: usam um repositório em memória no lugar do banco.

```bash
npm test
```

Outros comandos úteis:

```bash
npm run lint
npm run typecheck
npm run format
```

## Estrutura do projeto

```
src/
├── server.ts                 inicia o servidor e conecta as dependências
├── app.ts                    monta a aplicação Express
├── config/                   leitura e validação das variáveis de ambiente
├── database/                 conexão, script da tabela e comando de setup
├── modules/contacts/
│   ├── contact.routes.ts     rotas
│   ├── contact.controller.ts entrada e saída HTTP
│   ├── contact.service.ts    regras de negócio
│   ├── contact.repository.ts contrato de persistência
│   ├── mysql-contact.repository.ts  implementação em MySQL
│   └── contact.schemas.ts    validações
└── shared/                   erros, middlewares e utilitários comuns
tests/
├── unit/                     validações e regras de negócio
├── integration/              rotas HTTP de ponta a ponta
└── support/                  repositório em memória
```

## Decisões de projeto

- **Camadas com injeção de dependência:** o service depende do contrato `ContactRepository`, não do MySQL. Isso permite testar toda a API sem banco e trocar a persistência sem alterar regras de negócio.
- **Tratamento de erros centralizado:** controllers e services lançam erros de domínio (`NotFoundError`, `ValidationError`) e um único middleware os converte em respostas HTTP.
- **Regra do nome aplicada de forma literal:** todas as palavras precisam ter 3 letras ou mais, então nomes com partículas curtas, como "Maria da Silva", são recusados.
- **`PATCH` como atualização parcial:** segue a semântica do método HTTP e exige ao menos um campo.
- **`DELETE` sem corpo:** o status `204 No Content` não permite corpo na resposta, então o próprio status representa o sucesso.
- **Consultas parametrizadas:** todos os valores são enviados ao MySQL como parâmetros, evitando SQL injection.
- **`allowPublicKeyRetrieval` na conexão:** necessário para autenticar no MySQL 8 sem TLS em ambiente local. Em produção, a conexão deve usar TLS.

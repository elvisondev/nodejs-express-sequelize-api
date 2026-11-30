# API de cursos

## Apresentação do projeto

API REST para gerenciar pessoas (estudantes e docentes), categorias, cursos e matrículas. Inclui filtros por data e por cargo, consultas de matrículas, controle de capacidade dos cursos, desativação de estudantes com cancelamento transacional de matrículas e exclusão lógica dos registros.

As rotas não têm prefixo global: a API usa caminhos como `/pessoas` e `/cursos`. As requisições e respostas da API são JSON.

## Tecnologias utilizadas

Versões conforme registradas em `package.json`:

| Tecnologia/ferramenta | Versão declarada | Uso |
|---|---:|---|
| Node.js | Não há versão mínima ou faixa declarada | Runtime |
| Express | `^5.3.0` | Servidor e rotas HTTP |
| Sequelize | `^6.37.8` | ORM e modelos |
| Sequelize CLI | `6.6.5` | Migrations e seeders |
| SQLite3 | `6.0.1` | Banco de desenvolvimento e testes |
| Jest | `^30.5.2` | Testes de integração |
| Supertest | `^7.3.2` | Requisições HTTP nos testes |
| ESLint | `^10.15.0` | Análise estática |
| Prettier | Não declarado | Referenciado pelo script `format`, mas não listado como dependência |

## Instalação e configuração

1. Clone o repositório, entre na pasta do projeto e instale as dependências:

   ```bash
   npm install
   ```

2. Crie um arquivo `.env` na raiz para definir a porta. O projeto não define uma porta padrão:

   ```env
   PORT=3000
   ```

   `npm run dev` e `npm run dev:watch` carregam esse arquivo se ele existir. `npm run dev:2` exige que `.env` exista. Não há versão mínima do Node.js configurada em `package.json`.

3. O ambiente `development` usa SQLite em `src/database/storage/db.sqlite`. Garanta que a pasta `src/database/storage/` exista antes de executar as migrations; o arquivo do banco é criado pelo SQLite. A configuração está em `src/database/config/config.json`, e `.sequelizerc` aponta a CLI para esse arquivo, para as migrations e para os seeders do projeto.

4. Crie/atualize as tabelas:

   ```bash
   npx sequelize-cli db:migrate
   ```

5. Carregue os dados de exemplo:

   ```bash
   npx sequelize-cli db:seed:all
   ```

   Os seeders incluem pessoas, cargos, categorias, cursos e matrículas. O seeder de capacidade tenta atualizar o curso de ID `8`; se esse registro não existir, nenhum curso recebe capacidade por esse seeder.

Para reverter, a CLI oferece `npx sequelize-cli db:seed:undo:all` e `npx sequelize-cli db:migrate:undo:all`. Use esses comandos com cautela: eles removem os dados inseridos pelos seeders e desfazem as migrations.

O ambiente `test` usa SQLite em memória (`:memory:`) e é selecionado por `.env.test`, que define `NODE_ENV=test`. A configuração de produção declara MySQL, mas o projeto não lista um driver MySQL entre suas dependências.

## Executando a API

| Comando | Finalidade |
|---|---|
| `npm run dev` | Inicia `src/server.js` uma vez; carrega `.env` se existir. |
| `npm run dev:watch` | Inicia o servidor com `node --watch` para reiniciar ao detectar alterações. |
| `npm run dev:2` | Inicia com `--watch` e o inspetor do Node.js (`--inspect`); requer `.env`. |
| `npm run lint` | Executa `eslint .`. |
| `npm run lint:fix` | Executa `eslint . --fix`, aplicando correções automáticas. |
| `npm run format` | Executa `prettier . --write`. Prettier não está declarado nas dependências; o comando pode falhar após uma instalação limpa se não estiver disponível no ambiente. |

Com `PORT=3000`, o endereço é `http://localhost:3000`. O servidor usa `process.env.PORT` diretamente; não há fallback de porta no código.

## Estrutura do projeto

```text
.
├── arquivos-base/
│   ├── entidades.png
│   ├── requisitos.md
│   └── seeder*.js                 # Dados-base auxiliares
├── src/
│   ├── app.js
│   ├── server.js
│   ├── controllers/
│   ├── database/
│   │   ├── config/
│   │   ├── migrations/
│   │   ├── models/
│   │   ├── queries/
│   │   ├── seeders/
│   │   └── storage/               # SQLite local, ignorado pelo Git
│   ├── error/
│   ├── middlewares/
│   ├── routes/
│   ├── services/
│   └── utils/
├── tests/
│   └── integration/
├── .env.test
├── .sequelizerc
├── eslint.config.mjs
├── package.json
└── package-lock.json
```

## Documentação dos endpoints

Os exemplos de resposta abaixo omitem `createdAt`, `updatedAt` e `deletedAt`, campos gerenciados pelo Sequelize. IDs e valores são fictícios. Para os endpoints herdados do controller base, erros internos são registrados no servidor e respondem com `{"message":"Erro interno do servidor"}`; alguns erros encaminhados pelo middleware também incluem a propriedade `status`, conforme detalhado em [Códigos HTTP](#códigos-http).

### Pessoas

#### Resumo

| Método HTTP | Endpoint | Descrição | Status de sucesso |
|---|---|---|---:|
| `GET` | `/pessoas` | Lista pessoas ativas e não excluídas logicamente. | 200 |
| `GET` | `/pessoas/todos` | Lista pessoas ativas e inativas, não excluídas logicamente. | 200 |
| `GET` | `/pessoas/roles` | Filtra pessoas pelo query param `role_id`. | 200 |
| `GET` | `/pessoas/:id` | Busca pessoa ativa pelo ID. | 200 |
| `POST` | `/pessoas` | Cria pessoa. | 201 |
| `PUT` | `/pessoas/:id` | Atualiza pessoa. | 200 |
| `DELETE` | `/pessoas/:id` | Exclui logicamente pessoa. | 200 |
| `PUT` | `/pessoas/:estudante_id/cancela` | Desativa estudante e cancela suas matrículas em transação. | 200 |
| `GET` | `/pessoas/:estudante_id/matriculas` | Lista matrículas com status `matriculado`. | 200 |
| `GET` | `/pessoas/:estudante_id/matriculas/todos` | Lista matrículas de todos os status. | 200 |
| `GET` | `/pessoas/:estudante_id/matriculas/confirmadas` | Retorna contagem e até duas matrículas `matriculado`. | 200 |
| `GET` | `/pessoas/matriculas/lotadas` | Lista cursos cuja capacidade foi atingida. | 200 |
| `GET` | `/pessoas/:estudante_id/matriculas/:id` | Busca matrícula pelos dois IDs da rota. | 200 |
| `POST` | `/pessoas/:estudante_id/matriculas` | Cria matrícula usando os IDs do body. | 201 |
| `PUT` | `/pessoas/:estudante_id/matriculas/:id` | Atualiza matrícula filtrando pelos IDs da rota. | 200 |
| `DELETE` | `/pessoas/:estudante_id/matriculas/:id` | Exclui logicamente matrícula pelo ID da matrícula. | 200 |

Não há endpoints para CRUD direto de `Role`. A consulta de pessoas por cargo recebe `role_id` numérico; os cargos criados pelos seeders são `docente` e `estudante`.

#### `GET /pessoas`

- **URL:** `http://localhost:3000/pessoas`
- **Parâmetros de rota/query:** nenhum. **Body:** não utilizado.
- **Requisição:** `GET http://localhost:3000/pessoas`
- **Sucesso — 200:**

  ```json
  [
    {
      "id": 12,
      "nome": "Camila Duarte",
      "email": "camila.duarte@example.com",
      "cpf": "01234567890",
      "ativo": true,
      "role": "estudante",
      "role_id": 2
    }
  ]
  ```

- **Erros:** `500`, erro interno do servidor.

#### `GET /pessoas/todos`

- **URL:** `http://localhost:3000/pessoas/todos`
- **Parâmetros de rota/query:** nenhum. **Body:** não utilizado.
- **Requisição:** `GET http://localhost:3000/pessoas/todos`
- **Sucesso — 200:**

  ```json
  [
    {
      "id": 12,
      "nome": "Camila Duarte",
      "email": "camila.duarte@example.com",
      "cpf": "01234567890",
      "ativo": false,
      "role": "estudante",
      "role_id": 2
    }
  ]
  ```

  O escopo inclui pessoas inativas, mas o modo paranoid do Sequelize ainda exclui registros removidos logicamente.
- **Erros:** `500`, erro interno do servidor.

#### `GET /pessoas/roles`

- **URL:** `http://localhost:3000/pessoas/roles?role_id=2`
- **Parâmetros:** query `role_id`, obrigatório, inteiro positivo correspondente a um cargo existente. **Body:** não utilizado.
- **Requisição:** `GET http://localhost:3000/pessoas/roles?role_id=2`
- **Sucesso — 200:** retorna uma lista no formato da resposta de `GET /pessoas`; retorna `[]` se o cargo existe, mas não possui pessoas.
- **Exemplo de resposta:**

  ```json
  [
    {
      "id": 12,
      "nome": "Camila Duarte",
      "email": "camila.duarte@example.com",
      "cpf": "01234567890",
      "ativo": true,
      "role": "estudante",
      "role_id": 2
    }
  ]
  ```

- **Erros:**
  - `400`: `{"message":"O role_id deve ser um número inteiro positivo","status":400}`.
  - `404`: `{"message":"Cargo não encontrado para o ID informado.","status":404}`.
  - `500`: erro interno do servidor.

#### `GET /pessoas/:id`

- **URL:** `http://localhost:3000/pessoas/12`
- **Parâmetro de rota:** `id`, ID da pessoa. **Query/body:** não utilizados.
- **Requisição:** `GET http://localhost:3000/pessoas/12`
- **Sucesso — 200:**

  ```json
  {
    "id": 12,
    "nome": "Camila Duarte",
    "email": "camila.duarte@example.com",
    "cpf": "01234567890",
    "ativo": true,
    "role": "estudante",
    "role_id": 2
  }
  ```

- **Erros:** `404` com `{"message":"Id não encontrado"}` para ID inexistente, inativo ou excluído logicamente; `500` em falha interna.

#### `POST /pessoas`

- **URL:** `http://localhost:3000/pessoas`
- **Parâmetros:** nenhum. **Body JSON:** campos do modelo `nome`, `email`, `cpf`, `ativo`, `role` e `role_id`. O modelo não declara esses campos como obrigatórios (`allowNull: false`); informe os dados necessários ao domínio. `role_id` pode ser nulo.
- **Requisição:** `POST http://localhost:3000/pessoas` com `Content-Type: application/json` e o body:

  ```json
  {
    "nome": "Marina Costa",
    "email": "marina.costa@example.com",
    "cpf": "52998224725",
    "ativo": true,
    "role": "estudante",
    "role_id": 2
  }
  ```

- **Sucesso — 201:**

  ```json
  {
    "message": "Registro criado com sucesso",
    "data": {
      "id": 13,
      "nome": "Marina Costa",
      "email": "marina.costa@example.com",
      "cpf": "52998224725",
      "ativo": true,
      "role": "estudante",
      "role_id": 2
    }
  }
  ```

- **Erros:**
  - `400`: `{"message":"Os dados informados são inválidos. Verifique os campos e tente novamente.","status":400}`.
  - `409`: duplicidade de e-mail/CPF, com mensagem `O valor informado para o campo '<campo>' já está cadastrado.` e propriedade `status: 409`.
  - `500`: outra falha interna.

#### `PUT /pessoas/:id`

- **URL:** `http://localhost:3000/pessoas/12`
- **Parâmetro de rota:** `id`. **Query:** nenhuma. **Body:** objeto JSON parcial com os campos da pessoa; nenhum campo é exigido pelo controller.
- **Requisição:** `PUT http://localhost:3000/pessoas/12` com `Content-Type: application/json` e o body:

  ```json
  {
    "nome": "Marina Costa Lima",
    "ativo": true
  }
  ```

- **Sucesso — 200:** `{"message":"Atualizado com sucesso"}`.
- **Erros:** `404` com `{"message":"Registro não encontrado para atualização"}`; `500` em falha interna. Uma duplicidade de e-mail/CPF durante a atualização não é convertida em `409` pelo controller atual e pode resultar em `500`.

#### `DELETE /pessoas/:id`

- **URL:** `http://localhost:3000/pessoas/12`
- **Parâmetro de rota:** `id`. **Query/body:** não utilizados.
- **Requisição:** `DELETE http://localhost:3000/pessoas/12`
- **Sucesso — 200:** `{"message":"User deletado com suscesso"}`. A exclusão é lógica.
- **Erros:** `404` com `{"message":"User não encontrado para exclusão"}`; `500` em falha interna.

#### `PUT /pessoas/:estudante_id/cancela`

- **URL:** `http://localhost:3000/pessoas/12/cancela`
- **Parâmetro de rota:** `estudante_id`. **Query/body:** não utilizados.
- **Requisição:** `PUT http://localhost:3000/pessoas/12/cancela`
- **Sucesso — 200:** desativa a pessoa e define o status das matrículas para `cancelado` dentro de uma transação. Exemplo: `{"message":"Matriculas ref. estundante 12 canceladas"}`.
- **Erros:** `500` com `{"message":"Erro interno do servidor","status":500}` se a transação falhar; o rollback preserva pessoa e matrículas. O código atual não verifica se a pessoa foi encontrada antes de responder sucesso.

#### `GET /pessoas/:estudante_id/matriculas`

- **URL:** `http://localhost:3000/pessoas/12/matriculas`
- **Parâmetro de rota:** `estudante_id`. **Query/body:** não utilizados.
- **Requisição:** `GET http://localhost:3000/pessoas/12/matriculas`
- **Sucesso — 200:** lista matrículas com status `matriculado`.

  ```json
  [
    {
      "id": 31,
      "status": "matriculado",
      "estudante_id": 12,
      "curso_id": 4
    }
  ]
  ```

- **Erros:** `404` com `{"message":"Estundante não encontrado na base de dados"}`; `500` com `{"message":"Error interno do servidor"}`.

#### `GET /pessoas/:estudante_id/matriculas/todos`

- **URL:** `http://localhost:3000/pessoas/12/matriculas/todos`
- **Parâmetro de rota:** `estudante_id`. **Query/body:** não utilizados.
- **Requisição:** `GET http://localhost:3000/pessoas/12/matriculas/todos`
- **Sucesso — 200:** lista matrículas do estudante, incluindo status `matriculado` e `cancelado`.

  ```json
  [
    {
      "id": 31,
      "status": "cancelado",
      "estudante_id": 12,
      "curso_id": 4
    }
  ]
  ```

- **Erros:** `404` com `{"message":"Estundante não encontrado na base de dados"}`; `500` com `{"message":"Error interno do servidor"}`.

#### `GET /pessoas/:estudante_id/matriculas/confirmadas`

- **URL:** `http://localhost:3000/pessoas/12/matriculas/confirmadas`
- **Parâmetro de rota:** `estudante_id`. **Query/body:** não utilizados.
- **Requisição:** `GET http://localhost:3000/pessoas/12/matriculas/confirmadas`
- **Sucesso — 200:** objeto do Sequelize com `count` e `rows`. A consulta ordena por ID e limita `rows` a duas matrículas.

  ```json
  {
    "count": 3,
    "rows": [
      {
        "id": 31,
        "status": "matriculado",
        "estudante_id": 12,
        "curso_id": 4
      },
      {
        "id": 32,
        "status": "matriculado",
        "estudante_id": 12,
        "curso_id": 5
      }
    ]
  }
  ```

- **Erros:** `500` com `{"message":"Erro interno do servidor"}`.

#### `GET /pessoas/matriculas/lotadas`

- **URL:** `http://localhost:3000/pessoas/matriculas/lotadas`
- **Parâmetros/body:** nenhum.
- **Requisição:** `GET http://localhost:3000/pessoas/matriculas/lotadas`
- **Sucesso — 200:** array agrupado por curso; `[]` quando nenhum curso tem capacidade atingida.

  ```json
  [
    {
      "curso_id": 4,
      "count": 25
    }
  ]
  ```

- **Erros:** `500` com `{"message":"Erro interno do servidor","status":500}`.

#### `GET /pessoas/:estudante_id/matriculas/:id`

- **URL:** `http://localhost:3000/pessoas/12/matriculas/31`
- **Parâmetros de rota:** `estudante_id` e `id` da matrícula. **Query/body:** não utilizados.
- **Requisição:** `GET http://localhost:3000/pessoas/12/matriculas/31`
- **Sucesso — 200:**

  ```json
  {
    "id": 31,
    "status": "matriculado",
    "estudante_id": 12,
    "curso_id": 4
  }
  ```

- **Erros:** `404` com `{"message":"Busca não retornou nada"}` se a combinação dos IDs não localizar matrícula; `500` em falha interna.

#### `POST /pessoas/:estudante_id/matriculas`

- **URL:** `http://localhost:3000/pessoas/12/matriculas`
- **Parâmetro de rota:** `estudante_id`. **Query:** nenhuma.
- **Body JSON:** `estudante_id` e `curso_id` são necessários para localizar as entidades relacionadas; `status` é aceito e não possui validação de domínio. Use `status: "matriculado"` para uma matrícula ativa.
- **Requisição:** `POST http://localhost:3000/pessoas/12/matriculas` com `Content-Type: application/json` e o body:

  ```json
  {
    "estudante_id": 12,
    "curso_id": 4,
    "status": "matriculado"
  }
  ```

- **Sucesso — 201:**

  ```json
  {
    "message": "Registro criado com sucesso",
    "data": {
      "id": 31,
      "estudante_id": 12,
      "curso_id": 4,
      "status": "matriculado"
    }
  }
  ```

- **Erros:**
  - `404`: `Estudante não encontrado` ou `Curso não encontrado`, com o `status` correspondente no JSON.
  - `409`: `{"message":"Não há vagas disponíveis para este curso.","status":409}`.
  - `500`: outra falha interna.

  **Importante:** o controller cria a matrícula a partir do body e não compara `estudante_id` com `:estudante_id` da URL.

#### `PUT /pessoas/:estudante_id/matriculas/:id`

- **URL:** `http://localhost:3000/pessoas/12/matriculas/31`
- **Parâmetros de rota:** `estudante_id` e `id` da matrícula. **Query:** nenhuma. **Body:** objeto JSON parcial com campos da matrícula, sem campos obrigatórios definidos pelo controller.
- **Requisição:** `PUT http://localhost:3000/pessoas/12/matriculas/31` com `Content-Type: application/json` e o body:

  ```json
  {
    "status": "cancelado"
  }
  ```

- **Sucesso — 200:** `{"message":"Atualizado com sucesso"}`.
- **Erros:** `404` com `{"message":"Registro não encontrado para atualização"}` se não houver matrícula que corresponda aos dois IDs; `500` em falha interna.

#### `DELETE /pessoas/:estudante_id/matriculas/:id`

- **URL:** `http://localhost:3000/pessoas/12/matriculas/31`
- **Parâmetros de rota:** `estudante_id` e `id`; **query/body:** não utilizados.
- **Requisição:** `DELETE http://localhost:3000/pessoas/12/matriculas/31`
- **Sucesso — 200:** `{"message":"User deletado com suscesso"}`. A matrícula é excluída logicamente. O controller base localiza a matrícula somente por `id` e não valida `estudante_id`.
- **Erros:** `404` com `{"message":"User não encontrado para exclusão"}`; `500` em falha interna.

### Categorias

#### Resumo

| Método HTTP | Endpoint | Descrição | Status de sucesso |
|---|---|---|---:|
| `GET` | `/categorias` | Lista categorias não excluídas logicamente. | 200 |
| `GET` | `/categorias/:id` | Busca categoria pelo ID. | 200 |
| `POST` | `/categorias` | Cria categoria. | 201 |
| `PUT` | `/categorias/:id` | Atualiza categoria. | 200 |
| `DELETE` | `/categorias/:id` | Exclui logicamente categoria. | 200 |

#### `GET /categorias`

- **URL/requisição:** `GET http://localhost:3000/categorias`
- **Parâmetros/body:** nenhum.
- **Sucesso — 200:**

  ```json
  [
    {
      "id": 1,
      "titulo": "Node.js"
    }
  ]
  ```

- **Erros:** `500`, erro interno do servidor.

#### `GET /categorias/:id`

- **URL:** `http://localhost:3000/categorias/1`
- **Parâmetro de rota:** `id`. **Query/body:** nenhum.
- **Sucesso — 200:** `{"id":1,"titulo":"Node.js"}`.
- **Erros:** `404` com `{"message":"Id não encontrado"}`; `500` em falha interna.

#### `POST /categorias`

- **URL:** `http://localhost:3000/categorias`
- **Parâmetros:** nenhum. **Body JSON:** `titulo` é o campo do modelo; não há validação de obrigatoriedade definida no modelo.
- **Requisição:** `POST http://localhost:3000/categorias`, `Content-Type: application/json`, body `{"titulo":"Segurança de APIs"}`.
- **Sucesso — 201:**

  ```json
  {
    "message": "Registro criado com sucesso",
    "data": {
      "id": 5,
      "titulo": "Segurança de APIs"
    }
  }
  ```

- **Erros:** `500` em falha interna ou de persistência.

#### `PUT /categorias/:id`

- **URL:** `http://localhost:3000/categorias/1`
- **Parâmetro de rota:** `id`. **Body JSON:** objeto parcial; `titulo` é opcional para o controller.
- **Requisição:** `PUT http://localhost:3000/categorias/1`, `Content-Type: application/json`, body `{"titulo":"Node.js avançado"}`.
- **Sucesso — 200:** `{"message":"Atualizado com sucesso"}`.
- **Erros:** `404` com `{"message":"Registro não encontrado para atualização"}`; `500` em falha interna.

#### `DELETE /categorias/:id`

- **URL/requisição:** `DELETE http://localhost:3000/categorias/1`
- **Parâmetro de rota:** `id`. **Query/body:** nenhum.
- **Sucesso — 200:** `{"message":"User deletado com suscesso"}`. A exclusão é lógica.
- **Erros:** `404` com `{"message":"User não encontrado para exclusão"}`; `500` em falha interna.

### Cursos

#### Resumo

| Método HTTP | Endpoint | Descrição | Status de sucesso |
|---|---|---|---:|
| `GET` | `/cursos` | Lista cursos; aceita filtro inclusivo por data de início. | 200 |
| `GET` | `/cursos/:id` | Busca curso pelo ID. | 200 |
| `POST` | `/cursos` | Cria curso. | 201 |
| `PUT` | `/cursos/:id` | Atualiza curso. | 200 |
| `DELETE` | `/cursos/:id` | Exclui logicamente curso. | 200 |

#### `GET /cursos`

- **URL:** `http://localhost:3000/cursos`
- **Parâmetros de query opcionais:** `data_inicial` e `data_final`, formato `YYYY-MM-DD`. Cada limite pode ser informado sozinho; quando ambos existem, `data_inicial` não pode ser posterior a `data_final`. Os limites são inclusivos. **Body:** não utilizado.
- **Requisição:** `GET http://localhost:3000/cursos?data_inicial=2026-06-01&data_final=2026-06-30`
- **Sucesso — 200:**

  ```json
  [
    {
      "id": 4,
      "titulo": "APIs com Express",
      "descricao": "Desenvolvimento de APIs REST",
      "data_inicio": "2026-06-15",
      "categoria_id": 1,
      "docente_id": 5,
      "capacidade": 25
    }
  ]
  ```

- **Erros:**
  - `400`: data inválida — `{"message":"Data inválida. Utilize o formato YYYY-MM-DD e informe uma data existente.","status":400}`.
  - `400`: intervalo invertido — `{"message":"A data inicial não pode ser maior que a data final.","status":400}`.
  - `500`: falha interna.

#### `GET /cursos/:id`

- **URL:** `http://localhost:3000/cursos/4`
- **Parâmetro de rota:** `id`. **Query/body:** nenhum.
- **Sucesso — 200:** retorna um objeto no formato de curso usado na listagem.

  ```json
  {
    "id": 4,
    "titulo": "APIs com Express",
    "descricao": "Desenvolvimento de APIs REST",
    "data_inicio": "2026-06-15",
    "categoria_id": 1,
    "docente_id": 5,
    "capacidade": 25
  }
  ```

- **Erros:** `404` com `{"message":"Id não encontrado"}`; `500` em falha interna.

#### `POST /cursos`

- **URL:** `http://localhost:3000/cursos`
- **Parâmetros:** nenhum. **Body JSON:** campos do modelo `titulo`, `descricao`, `data_inicio`, `categoria_id`, `docente_id` e `capacidade`. A migration exige `categoria_id` e `docente_id` por chave estrangeira; `capacidade` permite nulo no banco, mas a criação de matrículas não aceita curso sem capacidade positiva definida.
- **Requisição:** `POST http://localhost:3000/cursos`, `Content-Type: application/json`:

  ```json
  {
    "titulo": "APIs com Express",
    "descricao": "Desenvolvimento de APIs REST",
    "data_inicio": "2026-06-15",
    "categoria_id": 1,
    "docente_id": 5,
    "capacidade": 25
  }
  ```

- **Sucesso — 201:**

  ```json
  {
    "message": "Registro criado com sucesso",
    "data": {
      "id": 4,
      "titulo": "APIs com Express",
      "descricao": "Desenvolvimento de APIs REST",
      "data_inicio": "2026-06-15",
      "categoria_id": 1,
      "docente_id": 5,
      "capacidade": 25
    }
  }
  ```

- **Erros:** `500` em falha interna ou de persistência.

#### `PUT /cursos/:id`

- **URL:** `http://localhost:3000/cursos/4`
- **Parâmetro de rota:** `id`. **Body JSON:** objeto parcial com campos do curso; nenhum campo é exigido pelo controller.
- **Requisição:** `PUT http://localhost:3000/cursos/4`, `Content-Type: application/json`, body `{"capacidade":30}`.
- **Sucesso — 200:** `{"message":"Atualizado com sucesso"}`.
- **Erros:** `404` com `{"message":"Registro não encontrado para atualização"}`; `500` em falha interna.

#### `DELETE /cursos/:id`

- **URL/requisição:** `DELETE http://localhost:3000/cursos/4`
- **Parâmetro de rota:** `id`. **Query/body:** nenhum.
- **Sucesso — 200:** `{"message":"User deletado com suscesso"}`. A exclusão é lógica.
- **Erros:** `404` com `{"message":"User não encontrado para exclusão"}`; `500` em falha interna.

## Regras de negócio implementadas

- **Pessoa:** `nome` tem validação de comprimento entre 3 e 150 caracteres; `email` passa pelo validador de e-mail do Sequelize. A migration cria índices únicos para `email` e `cpf`. Os conflitos são convertidos em `409` durante a criação.
- **CPF:** o campo é texto, deve conter exatamente 11 caracteres numéricos e pode preservar zeros à esquerda (por exemplo, `"01234567890"`). A validação não verifica os dígitos verificadores oficiais do CPF.
- **Atividade e exclusão:** o escopo padrão de pessoas lista apenas `ativo: true`; `/pessoas/todos` também inclui inativas. Pessoa, categoria, curso e matrícula usam `paranoid` do Sequelize; `DELETE` define exclusão lógica, não remove a linha fisicamente.
- **Relacionamentos:** uma categoria possui cursos; um curso pertence a uma categoria e a um docente e possui matrículas; uma matrícula pertence a uma pessoa estudante e a um curso; um cargo pode estar associado a pessoas.
- **Matrículas por estudante:** `/matriculas` retorna status `matriculado`; `/matriculas/todos` não filtra status; `/matriculas/confirmadas` também filtra `matriculado`, mas limita as linhas retornadas a duas.
- **Cancelamento:** `PUT /pessoas/:estudante_id/cancela` atualiza `ativo` para `false` e as matrículas do estudante para `cancelado` na mesma transação. Uma falha no cancelamento provoca rollback. O `DELETE /pessoas/:id` não aciona esse fluxo.
- **Capacidade:** a capacidade é um atributo individual do curso. A criação de matrícula conta somente matrículas com status `matriculado`; se a contagem atingiu a capacidade, retorna `409` com `Não há vagas disponíveis para este curso.`. A consulta `/pessoas/matriculas/lotadas` também considera matrículas `matriculado`; matrículas `cancelado` não contam.
- **Capacidade ausente:** a migration permite `capacidade` nula, mas a comparação atual `totalMatriculas >= curso.capacidade` trata `null` como zero em JavaScript. Assim, cursos sem capacidade definida podem rejeitar novas matrículas com `409`, ainda que não tenham matrículas. Defina uma capacidade explícita para os cursos que receberão matrículas.
- **Vínculo matrícula/rota:** na criação, `estudante_id` é lido do body, sem ser comparado ao `:estudante_id` da URL. Na exclusão, o controller usa apenas `id` da matrícula e ignora o estudante da URL. A atualização e a busca genéricas filtram por ambos os parâmetros.

## Códigos HTTP

| Código | Significado | Uso real na API |
|---:|---|---|
| `200` | OK | Listagens e buscas; atualização; exclusão lógica; desativação/cancelamento. |
| `201` | Created | Criação de pessoa, categoria, curso ou matrícula. |
| `400` | Bad Request | Validação de `role_id`, datas ou erro de validação do modelo durante criação. |
| `404` | Not Found | Pessoa, categoria, curso, matrícula ou cargo não encontrado. A mensagem depende da rota; exemplos estão documentados acima. |
| `409` | Conflict | E-mail/CPF duplicado na criação ou matrícula sem vaga disponível. |
| `500` | Internal Server Error | Erros inesperados de banco/aplicação e exceções encaminhadas ao middleware. |

O objeto de erro gerado pelas classes `ErrorBase` contém `message` e `status`; erros tratados diretamente por alguns métodos do controller retornam apenas `message`. O código `401` existe na constante interna, mas não é usado por nenhuma rota implementada.

## Testes automatizados

O projeto usa Jest e Supertest. Os testes de integração estão em `tests/integration/`. `.env.test` define `NODE_ENV=test` e `src/database/config/config.json` seleciona SQLite em memória nesse ambiente. Os testes criam o esquema com `sequelize.sync()`; alguns também aplicam a migration de unicidade diretamente.

| Comando | Finalidade |
|---|---|
| `npm test` | Script nativo `node --test`, com glob `src/test/*.test.js`. Atualmente não há arquivos nesse caminho: o comando termina com zero testes, sem validar a suíte Jest. |
| `npm run test:jest` | Executa a suíte Jest de integração. |
| `npm run test:jest -- --runInBand tests/integration/pessoas.test.js` | Executa um arquivo Jest específico, sequencialmente. |
| `npm run test:report` | Executa Jest e grava relatório JSON em `docs/test-reports/jest-results.json`; crie esse diretório antes, se ainda não existir. |

Os cenários de integração existentes cobrem:

- filtros de cursos por intervalo de datas, limites inclusivos e rejeição de datas inválidas;
- capacidade atingida, cursos lotados e desconsideração de matrículas canceladas;
- rejeição de novas matrículas sem vagas, com resposta `409`;
- formato do CPF, exatamente 11 dígitos numéricos e preservação de zero à esquerda;
- unicidade de e-mail e CPF durante a criação;
- atualização de pessoa, filtros por `role_id`, cargo inexistente e parâmetros de cargo inválidos;
- desativação de estudante, cancelamento de matrículas e rollback em caso de falha.

Na validação deste README, `npm run test:jest -- --runInBand` passou: **6 suítes e 39 testes**. O script nativo `npm test` executou **0 testes** porque não existem testes no caminho configurado.

## Melhorias futuras e divergências conhecidas

`arquivos-base/requisitos.md` marca RF01 a RF07 como implementados. Os requisitos de consulta por datas (RF05), lotação e matrículas (RF06) e cancelamento transacional (RF07) têm implementação e testes de integração. As pendências abaixo são limitações observáveis no código atual, não funcionalidades já concluídas:

- validar os dígitos verificadores do CPF, além do comprimento e do formato numérico;
- fazer a criação de matrícula validar/usar o estudante informado na URL; também decidir se a exclusão deve conferir o vínculo entre estudante e matrícula;
- converter conflitos de unicidade em `409` também na atualização de pessoa; atualmente o tratamento genérico pode retornar `500`;
- definir e validar capacidade positiva obrigatória, alinhar os seeders com essa regra e cobrir o caso de curso sem capacidade;
- alinhar o script `npm test` com a localização dos testes Jest ou adicionar testes nativos no diretório esperado;
- declarar Prettier como dependência de desenvolvimento ou ajustar/remover o script `format`.

As divergências entre a implementação e documentos locais incluem a filtragem de pessoas: a API exige `role_id`, não `role=estudante|docente`. O arquivo `docs/PENDENCIAS.md` presente no ambiente de trabalho descreve RF05–RF07 como pendentes, mas diverge do código, dos testes e do checklist atual em `arquivos-base/requisitos.md`. `docs/` é ignorado pelo Git e esse arquivo local não faz parte dos arquivos rastreados do repositório.

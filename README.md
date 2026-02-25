# Demands Backend

API REST para gerenciamento de demandas, construída com **NestJS**, **TypeORM** e **MySQL**, seguindo os princípios de **Clean Architecture** e **Domain-Driven Design (DDD)**.

---

## Stack & Versões

| Tecnologia       | Versão     |
| ---------------- | ---------- |
| Node.js          | >= 22.x    |
| TypeScript       | ^5.7       |
| NestJS           | ^11.0      |
| TypeORM          | ^0.3.28    |
| MySQL            | 8.0        |
| class-validator  | ^0.14      |
| class-transformer| ^0.5       |

---

## Estrutura do Projeto

```
src/
├── main.ts                       # Bootstrap da aplicação
├── app.module.ts                 # Módulo raiz
├── data-source.ts                # DataSource do TypeORM (CLI de migrations)
│
├── migrations/                   # Migrations do banco de dados
│   └── 1740525000000-InitDatabase.ts
│
├── modules/                      # Módulos de domínio (features)
│   └── health/
│       ├── health.module.ts
│       └── presentation/
│           └── health.controller.ts
│
└── shared/                       # Camada compartilhada (cross-cutting)
    ├── shared.module.ts
    ├── application/
    │   └── use-case.interface.ts          # Contrato base para Use Cases
    ├── domain/
    │   ├── entity.base.ts                 # Classe base de entidades
    │   ├── repository.interface.ts        # Contrato base de repositórios
    │   └── value-object.base.ts           # Classe base de Value Objects
    ├── infrastructure/
    │   ├── database/
    │   │   └── database.module.ts         # Configuração do TypeORM
    │   ├── filters/
    │   │   └── http-exception.filter.ts   # Filtro global de exceções
    │   └── interceptors/
    │       └── logging.interceptor.ts     # Interceptor de logging
    └── presentation/
        └── dto/
            └── pagination.dto.ts          # DTO base para paginação
```

### Camadas (Clean Architecture + DDD)

| Camada             | Responsabilidade                                                 |
| ------------------ | ---------------------------------------------------------------- |
| **Presentation**   | Controllers, DTOs — entrada/saída HTTP                           |
| **Application**    | Use Cases — orquestração das regras de negócio                   |
| **Domain**         | Entidades, Value Objects, interfaces de repositório              |
| **Infrastructure** | Banco de dados, filtros, interceptors — detalhes de implementação|

> Cada **módulo de feature** (`src/modules/*`) segue essa mesma separação em subcamadas.

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) >= 22
- [Docker](https://www.docker.com/) e [Docker Compose](https://docs.docker.com/compose/)

---

## Configuração de Ambiente

Copie o arquivo de exemplo e preencha as variáveis:

```bash
cp .env.example .env
```

| Variável       | Descrição                    | Exemplo       |
| -------------- | ---------------------------- | ------------- |
| `DB_HOST`      | Host do banco de dados       | `localhost`   |
| `DB_PORT`      | Porta do MySQL               | `3306`        |
| `DB_USERNAME`  | Usuário do banco             | `demands`     |
| `DB_PASSWORD`  | Senha do banco               | `demands123`  |
| `DB_DATABASE`  | Nome do banco de dados       | `demands_db`  |

---

## Iniciando o Projeto

### 1. Subir o banco de dados

```bash
docker compose -f docker/docker-compose.yml up -d
```

Aguarde o container ficar saudável (healthcheck configurado com intervalo de 10s).

### 2. Instalar dependências

```bash
npm install
```

### 3. Executar as migrations

```bash
npm run migration:run
```

### 4. Iniciar a aplicação

```bash
# Desenvolvimento (watch mode)
npm run start:dev

# Produção
npm run build
npm run start:prod
```

A aplicação estará disponível em `http://localhost:3000`.

---

## Migrations

O projeto utiliza o **TypeORM CLI** para gerenciar migrations. O arquivo `src/data-source.ts` é o DataSource dedicado para a CLI.

### Comandos disponíveis

| Comando                       | Descrição                                                        |
| ----------------------------- | ---------------------------------------------------------------- |
| `npm run migration:generate`  | Gera uma migration com base nas diferenças entre entidades e DB  |
| `npm run migration:run`       | Executa todas as migrations pendentes                            |
| `npm run migration:revert`    | Reverte a última migration executada                             |

### Gerar uma nova migration

O TypeORM compara as entidades (`*.entity.ts`) com o estado atual do banco e gera o SQL de diferença automaticamente:

```bash
npm run migration:generate -- src/migrations/NomeDaMigration
```

> As migrations ficam em `src/migrations/` e são carregadas automaticamente pelo DataSource.

---

## Scripts Disponíveis

| Script              | Descrição                              |
| ------------------- | -------------------------------------- |
| `npm run build`     | Compila o projeto                      |
| `npm run start`     | Inicia a aplicação                     |
| `npm run start:dev` | Inicia em modo watch (desenvolvimento) |
| `npm run start:prod`| Inicia em modo produção                |
| `npm run lint`      | Executa o ESLint com auto-fix          |
| `npm run format`    | Formata o código com Prettier          |
| `npm test`          | Executa os testes unitários            |
| `npm run test:cov`  | Executa os testes com cobertura        |
| `npm run test:e2e`  | Executa os testes end-to-end           |

---

## Docker

O `docker-compose.yml` sobe um container MySQL 8.0 com as seguintes configurações:

| Configuração           | Valor          |
| ---------------------- | -------------- |
| Container name         | `demands-mysql`|
| Porta exposta          | `3306`         |
| Banco criado           | `demands_db`   |
| Usuário                | `demands`      |
| Senha                  | `demands123`   |
| Volume persistente     | `mysql_data`   |
| Healthcheck            | `mysqladmin ping` (10s interval) |

### Comandos úteis

```bash
# Subir
docker compose -f docker/docker-compose.yml up -d

# Derrubar
docker compose -f docker/docker-compose.yml down

# Derrubar e remover volumes (⚠️ apaga dados)
docker compose -f docker/docker-compose.yml down -v

# Logs
docker logs -f demands-mysql
```

---

## Modelo de Dados

O banco é composto por 6 tabelas, criadas pela migration `InitDatabase`:

```
companies ──< requesters ──< requester_demands >── demands
                                    │
                                    ▼
                                comments ──< attachments
                                demands  ──< attachments
```

| Tabela              | Descrição                                              |
| ------------------- | ------------------------------------------------------ |
| `companies`         | Empresas cadastradas                                   |
| `requesters`        | Solicitantes (usuários), vinculados a uma empresa      |
| `demands`           | Demandas (bugs, tasks, features) com status e tipo     |
| `requester_demands` | Relacionamento N:M entre solicitantes e demandas       |
| `comments`          | Comentários em demandas, vinculados via FK composta    |
| `attachments`       | Anexos polimórficos (de demandas ou comentários)       |

---

## Licença

Este projeto é privado e de uso restrito.

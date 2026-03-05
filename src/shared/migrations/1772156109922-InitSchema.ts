import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1772156109922 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            -- 1. Criação de Extensões e Tipos Enum
            CREATE TYPE user_role AS ENUM ('Requester', 'Attender');
            CREATE TYPE demand_status AS ENUM ('NOT_STARTED', 'PROGRESS', 'BLOCKED', 'FINALIZED');
            CREATE TYPE demand_type AS ENUM ('BUG', 'TASK', 'FEATURE');
            CREATE TYPE attachment_origin AS ENUM ('DEMAND', 'COMMENT');

            -- 2. Função para automação do updated_at
            CREATE OR REPLACE FUNCTION update_updated_at_column()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.updated_at = CURRENT_TIMESTAMP;
                RETURN NEW;
            END;
            $$ language 'plpgsql';

            -- 3. Tabelas

            CREATE TABLE companies (
                id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE users (
                id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                company_id INT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
                password_hash VARCHAR(255) NOT NULL,
                role user_role NOT NULL DEFAULT 'Requester',
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE demands (
                id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                title VARCHAR(100) NOT NULL,
                description TEXT NOT NULL,
                status demand_status NOT NULL DEFAULT 'NOT_STARTED',
                type demand_type NOT NULL,
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                deleted_at TIMESTAMPTZ
            );

            -- Tabela de junção (N:N) entre Users e Demands
            CREATE TABLE users_demands (
                user_id INT NOT NULL REFERENCES users(id),
                demand_id INT NOT NULL REFERENCES demands(id),
                is_owner BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, demand_id)
            );

            CREATE TABLE comments (
                id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                content TEXT NOT NULL,
                user_id INT REFERENCES users(id) ON DELETE SET NULL,
                demand_id INT NOT NULL REFERENCES demands(id) ON DELETE CASCADE,
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                deleted_at TIMESTAMPTZ
            );

            CREATE TABLE attachments (
                id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                original_name VARCHAR(255) NOT NULL,
                storage_path TEXT NOT NULL,
                mime_type VARCHAR(100) NOT NULL,
                origin_type attachment_origin NOT NULL,
                fk_origin INT NOT NULL,
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                deleted_at TIMESTAMPTZ
            );

            -- 4. Aplicação dos Triggers de Updated_at
            CREATE TRIGGER update_companies_modtime BEFORE UPDATE ON companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
            CREATE TRIGGER update_users_modtime BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
            CREATE TRIGGER update_demands_modtime BEFORE UPDATE ON demands FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
            CREATE TRIGGER update_users_demands_modtime BEFORE UPDATE ON users_demands FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
            CREATE TRIGGER update_comments_modtime BEFORE UPDATE ON comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
            CREATE TRIGGER update_attachments_modtime BEFORE UPDATE ON attachments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

            -- 5. Índices Recomendados
            CREATE INDEX idx_users_company ON users(company_id);
            CREATE INDEX idx_demands_status ON demands(status);
            CREATE INDEX idx_comments_demand ON comments(demand_id);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE IF EXISTS attachments CASCADE;
            DROP TABLE IF EXISTS comments CASCADE;
            DROP TABLE IF EXISTS users_demands CASCADE;
            DROP TABLE IF EXISTS demands CASCADE;
            DROP TABLE IF EXISTS users CASCADE;
            DROP TABLE IF EXISTS companies CASCADE;

            DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

            DROP TYPE IF EXISTS attachment_origin CASCADE;
            DROP TYPE IF EXISTS demand_type CASCADE;
            DROP TYPE IF EXISTS demand_status CASCADE;
            DROP TYPE IF EXISTS user_role CASCADE;
        `);
    }

}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitDatabase1740525000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.startTransaction();

        try {
            await this.createCompaniesTable(queryRunner);
            await this.createRequestersTable(queryRunner);
            await this.createDemandsTable(queryRunner);
            await this.createRequesterDemandsTable(queryRunner);
            await this.createCommentsTable(queryRunner);
            await this.createAttachmentsTable(queryRunner);

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.startTransaction();

        try {
            await queryRunner.query(`DROP TABLE IF EXISTS attachments`);
            await queryRunner.query(`DROP TABLE IF EXISTS comments`);
            await queryRunner.query(`DROP TABLE IF EXISTS requester_demands`);
            await queryRunner.query(`DROP TABLE IF EXISTS demands`);
            await queryRunner.query(`DROP TABLE IF EXISTS requesters`);
            await queryRunner.query(`DROP TABLE IF EXISTS companies`);

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
    }

    private async createCompaniesTable(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS companies (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        name VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB
    `);
    }

    private async createRequestersTable(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS requesters (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        company_id INT UNSIGNED NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP NULL DEFAULT NULL,
        PRIMARY KEY (id),
        CONSTRAINT fk_requester_company FOREIGN KEY (company_id)
          REFERENCES companies (id) ON DELETE RESTRICT
      ) ENGINE=InnoDB
    `);
    }

    private async createDemandsTable(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS demands (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        status ENUM('NOT_STARTED', 'PROGRESS', 'BLOCKED', 'FINALIZED') DEFAULT 'NOT_STARTED',
        type ENUM('BUG', 'TASK', 'FEATURE') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP NULL DEFAULT NULL,
        PRIMARY KEY (id),
        INDEX idx_demand_status (status)
      ) ENGINE=InnoDB
    `);
    }

    private async createRequesterDemandsTable(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS requester_demands (
        requester_id INT UNSIGNED NOT NULL,
        demand_id INT UNSIGNED NOT NULL,
        is_owner BOOLEAN NOT NULL DEFAULT FALSE,
        assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (requester_id, demand_id),
        CONSTRAINT fk_rd_requester FOREIGN KEY (requester_id)
          REFERENCES requesters (id) ON DELETE CASCADE,
        CONSTRAINT fk_rd_demand FOREIGN KEY (demand_id)
          REFERENCES demands (id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    }

    private async createCommentsTable(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS comments (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        requester_id INT UNSIGNED NOT NULL,
        demand_id INT UNSIGNED NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP NULL DEFAULT NULL,
        PRIMARY KEY (id),
        CONSTRAINT fk_comment_requester_demand
          FOREIGN KEY (requester_id, demand_id)
          REFERENCES requester_demands (requester_id, demand_id)
          ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
    }

    private async createAttachmentsTable(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS attachments (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        original_name VARCHAR(255) NOT NULL,
        storage_path VARCHAR(512) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        origin_type ENUM('DEMAND', 'COMMENT') NOT NULL,
        origin_id INT UNSIGNED NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP NULL DEFAULT NULL,
        PRIMARY KEY (id),
        INDEX idx_attachment_origin (origin_type, origin_id)
      ) ENGINE=InnoDB
    `);
    }
}

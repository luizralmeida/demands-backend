import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';

export enum AttachmentOrigin {
    DEMAND = 'DEMAND',
    COMMENT = 'COMMENT'
}

@Entity('attachments')
export class AttachmentEntity {
    @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
    id: number;

    @Column({ type: 'varchar', length: 255 })
    original_name: string;

    @Column({ type: 'text' })
    storage_path: string;

    @Column({ type: 'varchar', length: 100 })
    mime_type: string;

    @Column({ type: 'enum', enum: AttachmentOrigin })
    origin_type: AttachmentOrigin;

    @Column({ name: 'fk_origin' })
    fk_origin: number;

    @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    updated_at: Date;

    @DeleteDateColumn({ type: 'timestamptz', nullable: true })
    deleted_at: Date;
}

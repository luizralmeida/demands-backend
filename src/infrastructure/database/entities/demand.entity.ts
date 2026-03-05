import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany } from 'typeorm';
import { UserDemandEntity } from './user-demand.entity';
import { CommentEntity } from './comment.entity';

export enum DemandStatus {
    NOT_STARTED = 'NOT_STARTED',
    PROGRESS = 'PROGRESS',
    BLOCKED = 'BLOCKED',
    FINALIZED = 'FINALIZED'
}

export enum DemandType {
    BUG = 'BUG',
    TASK = 'TASK',
    FEATURE = 'FEATURE'
}

@Entity('demands')
export class DemandEntity {
    @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
    id: number;

    @Column({ type: 'varchar', length: 100 })
    title: string;

    @Column({ type: 'text' })
    description: string;

    @Column({ type: 'enum', enum: DemandStatus, default: DemandStatus.NOT_STARTED })
    status: DemandStatus;

    @Column({ type: 'enum', enum: DemandType })
    type: DemandType;

    @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    updated_at: Date;

    @DeleteDateColumn({ type: 'timestamptz', nullable: true })
    deleted_at: Date;

    @OneToMany(() => UserDemandEntity, ud => ud.demand)
    userDemands: UserDemandEntity[];

    @OneToMany(() => CommentEntity, comment => comment.demand)
    comments: CommentEntity[];
}

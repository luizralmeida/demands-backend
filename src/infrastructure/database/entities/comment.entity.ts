import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { UserEntity } from './user.entity';
import { DemandEntity } from './demand.entity';

@Entity('comments')
export class CommentEntity {
    @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
    id: number;

    @Column({ type: 'text' })
    content: string;

    @Column({ name: 'user_id', nullable: true })
    user_id: number;

    @ManyToOne(() => UserEntity, { onDelete: 'SET NULL' })
    @JoinColumn({ name: 'user_id' })
    user: UserEntity;

    @Column({ name: 'demand_id' })
    demand_id: number;

    @ManyToOne(() => DemandEntity, demand => demand.comments, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'demand_id' })
    demand: DemandEntity;

    @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    updated_at: Date;

    @DeleteDateColumn({ type: 'timestamptz', nullable: true })
    deleted_at: Date;
}

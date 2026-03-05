import { Entity, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { UserEntity } from './user.entity';
import { DemandEntity } from './demand.entity';

@Entity('users_demands')
export class UserDemandEntity {
    @PrimaryColumn()
    user_id: number;

    @PrimaryColumn()
    demand_id: number;

    @Column({ type: 'boolean', default: false })
    is_owner: boolean;

    @ManyToOne(() => UserEntity, user => user.userDemands)
    @JoinColumn({ name: 'user_id' })
    user: UserEntity;

    @ManyToOne(() => DemandEntity, demand => demand.userDemands)
    @JoinColumn({ name: 'demand_id' })
    demand: DemandEntity;

    @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    updated_at: Date;
}

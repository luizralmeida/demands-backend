import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { CompanyEntity } from './company.entity';
import { UserDemandEntity } from './user-demand.entity';

export enum UserRole {
    REQUESTER = 'Requester',
    ATTENDER = 'Attender'
}

@Entity('users')
export class UserEntity {
    @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
    id: number;

    @Column({ type: 'varchar', length: 100 })
    name: string;

    @Column({ name: 'company_id' })
    company_id: number;

    @ManyToOne(() => CompanyEntity, company => company.users, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'company_id' })
    company: CompanyEntity;

    @Column({ type: 'varchar', length: 255 })
    password_hash: string;

    @Column({ type: 'enum', enum: UserRole, default: UserRole.REQUESTER })
    role: UserRole;

    @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    updated_at: Date;

    @OneToMany(() => UserDemandEntity, ud => ud.user)
    userDemands: UserDemandEntity[];
}

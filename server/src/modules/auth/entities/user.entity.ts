import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { RoleEntity } from './role.entity';
import { TaskEntity } from '../../tasks/entities/task.entity';

@Entity('users')
export class UserEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    first_name: string;

    @Column()
    last_name: string;

    @Column({ nullable: true })
    patronymic: string;

    @Column({ unique: true })
    login: string;

    @Column()
    password_hash: string;

    @ManyToOne(() => RoleEntity)
    @JoinColumn({ name: 'role_id' })
    role: RoleEntity;

    @ManyToOne(() => UserEntity, (user) => user.subordinates, {
        nullable: true,
    })
    @JoinColumn({ name: 'manager_id' })
    manager: UserEntity | null;

    @OneToMany(() => UserEntity, (user) => user.manager)
    subordinates: UserEntity[];

    @OneToMany(() => TaskEntity, (task) => task.creator)
    created_tasks: TaskEntity[];

    @OneToMany(() => TaskEntity, (task) => task.assignee)
    assigned_tasks: TaskEntity[];
}

import 'reflect-metadata';
import * as argon2 from 'argon2';
import { DataSource } from 'typeorm';
import { RoleEntity } from './modules/auth/entities/role.entity';
import { UserEntity } from './modules/auth/entities/user.entity';
import { TaskEntity } from './modules/tasks/entities/task.entity';

// TODO: Это тестовый файл для создания пользователя с ролью manager при старте приложения в docker

const DEFAULT_ROLE_NAME = 'user';

const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.POSTGRES_HOST || 'postgres',
    port: Number(process.env.POSTGRES_PORT) || 5432,
    username: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
    synchronize: true,
    entities: [UserEntity, RoleEntity, TaskEntity],
});

const seedManager = async () => {
    await dataSource.initialize();

    const userRepository = dataSource.getRepository(UserEntity);
    const roleRepository = dataSource.getRepository(RoleEntity);
    const login = process.env.DEFAULT_MANAGER_LOGIN || 'manager';
    const existsUser = await userRepository.findOne({ where: { login } });

    if (existsUser) {
        await dataSource.destroy();
        return;
    }

    let role = await roleRepository.findOne({
        where: { name: DEFAULT_ROLE_NAME },
    });

    if (!role) {
        role = await roleRepository.save(
            roleRepository.create({ name: DEFAULT_ROLE_NAME }),
        );
    }

    const password = process.env.DEFAULT_MANAGER_PASSWORD || 'manager123';
    const manager = userRepository.create({
        first_name: process.env.DEFAULT_MANAGER_FIRST_NAME || 'Manager',
        last_name: process.env.DEFAULT_MANAGER_LAST_NAME || 'User',
        patronymic: process.env.DEFAULT_MANAGER_PATRONYMIC || null,
        login,
        password_hash: await argon2.hash(password),
        role,
        manager: null,
    });

    await userRepository.save(manager);
    await dataSource.destroy();
};

seedManager().catch(async (error) => {
    if (dataSource.isInitialized) {
        await dataSource.destroy();
    }

    console.error(error);
    process.exit(1);
});

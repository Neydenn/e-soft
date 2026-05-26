import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { RoleEntity } from './entities/role.entity';
import { Repository } from 'typeorm';
import { CreateUserData } from './types/auth.types';

const DEFAULT_ROLE_NAME = 'user';

@Injectable()
export class AuthRepository {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,

        @InjectRepository(RoleEntity)
        private readonly roleRepository: Repository<RoleEntity>,
    ) {}

    async createUser(data: CreateUserData): Promise<UserEntity> {
        const defaultRole = await this.findRoleByName(DEFAULT_ROLE_NAME);
        const user = this.userRepository.create({
            first_name: data.first_name,
            last_name: data.last_name,
            patronymic: data.patronymic,
            login: data.login,
            password_hash: data.password_hash,
            role: defaultRole ?? undefined,
            manager: data.manager ? { id: data.manager.id } : null,
        });

        const savedUser = await this.userRepository.save(user);
        return (await this.findUserById(savedUser.id)) ?? savedUser;
    }

    findUserByLogin(login: string): Promise<UserEntity | null> {
        return this.userRepository.findOne({
            where: { login },
            relations: { role: true, manager: true },
        });
    }

    findUserById(id: number): Promise<UserEntity | null> {
        return this.userRepository.findOne({
            where: { id },
            relations: { role: true, manager: true },
        });
    }

    findSubordinates(managerId: number): Promise<UserEntity[]> {
        return this.userRepository.find({
            where: { manager: { id: managerId } },
            relations: { manager: true },
            order: { last_name: 'ASC', first_name: 'ASC' },
        });
    }

    private findRoleByName(name: string): Promise<RoleEntity | null> {
        return this.roleRepository.findOne({
            where: { name },
        });
    }
}

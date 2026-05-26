import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { RoleEntity } from './entities/role.entity';
import { Repository } from 'typeorm';
import { PermissionEntity } from './entities/permissions.entity';
import { CreateUserData } from './types/auth.types';

const DEFAULT_ROLE_NAME = 'user';

@Injectable()
export class AuthRepository {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,

        @InjectRepository(RoleEntity)
        private readonly roleRepository: Repository<RoleEntity>,

        @InjectRepository(PermissionEntity)
        private readonly permissionRepository: Repository<PermissionEntity>,
    ) {}

    async createUser(data: CreateUserData): Promise<UserEntity> {
        const defaultRole = await this.findRoleByName(DEFAULT_ROLE_NAME);
        const user = this.userRepository.create({
            ...data,
            role: defaultRole ?? undefined,
        });

        const savedUser = await this.userRepository.save(user);
        return (await this.findUserById(savedUser.id)) ?? savedUser;
    }

    findUserByLogin(login: string): Promise<UserEntity | null> {
        return this.userRepository.findOne({
            where: { login },
            relations: { role: true },
        });
    }

    findUserById(id: number): Promise<UserEntity | null> {
        return this.userRepository.findOne({
            where: { id },
            relations: { role: true },
        });
    }

    private findRoleByName(name: string): Promise<RoleEntity | null> {
        return this.roleRepository.findOne({
            where: { name },
        });
    }
}

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from '../../infrastructure/redis.module';
import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repo';
import { AuthService } from './auth.service';
import { PermissionEntity } from './entities/permissions.entity';
import { RoleEntity } from './entities/role.entity';
import { UserEntity } from './entities/user.entity';
import { JwtAuthGuard } from './jwt/jwt-auth.guard';
import { JwtTokenService } from './jwt/jwt-token.service';
import { RefreshTokenService } from './jwt/refresh-token.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([UserEntity, RoleEntity, PermissionEntity]),
        JwtModule.register({}),
        RedisModule,
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        AuthRepository,
        JwtTokenService,
        RefreshTokenService,
        JwtAuthGuard,
    ],
    exports: [AuthService, JwtTokenService, JwtAuthGuard],
})
export class AuthModule {}

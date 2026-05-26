import {BadRequestException, ConflictException, Injectable, UnauthorizedException,} from '@nestjs/common';
import { AuthRepository } from './auth.repo';
import { RegisterDto } from './dto/register.dto';
import { UserEntity } from './entities/user.entity';
import * as argon2 from 'argon2';
import { JwtTokenService } from './jwt/jwt-token.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenService } from './jwt/refresh-token.service';
import { AuthResponse, UserResponse } from './types/auth.types';

@Injectable()
export class AuthService {
    constructor(
        private readonly authRepo: AuthRepository,
        private readonly jwtTokenService: JwtTokenService,
        private readonly refreshTokenService: RefreshTokenService,
    ) {}

    private async getHashPassword(password: string): Promise<string> {
        return argon2.hash(password);
    }

    toUserResponse(user: UserEntity): UserResponse {
        return {
            id: user.id,
            firstName: user.first_name,
            lastName: user.last_name,
            patronymic: user.patronymic,
            login: user.login,
            manager: user.manager
                ? {
                      id: user.manager.id,
                      firstName: user.manager.first_name,
                      lastName: user.manager.last_name,
                      patronymic: user.manager.patronymic,
                      login: user.manager.login,
                      manager: null,
                  }
                : null,
        };
    }

    async registerUser(registerData: RegisterDto): Promise<AuthResponse> {
        const existsUser = await this.authRepo.findUserByLogin(
            registerData.login,
        );

        if (existsUser) {
            throw new ConflictException('User with this login already exists');
        }

        const manager = registerData.managerLogin
            ? await this.authRepo.findUserByLogin(registerData.managerLogin)
            : null;

        if (registerData.managerLogin && !manager) {
            throw new BadRequestException(
                'Руководитель с таким логином не найден',
            );
        }

        const hash_password: string = await this.getHashPassword(
            registerData.password,
        );
        const user: UserEntity = await this.authRepo.createUser({
            first_name: registerData.firstName,
            last_name: registerData.lastName,
            patronymic: registerData.patronymic,
            login: registerData.login,
            password_hash: hash_password,
            manager: manager ? { id: manager.id } : null,
        });

        const tokens = await this.jwtTokenService.createTokens(user);

        return { ...tokens, user: this.toUserResponse(user) };
    }

    async loginUser(loginData: LoginDto): Promise<AuthResponse> {
        const user = await this.authRepo.findUserByLogin(loginData.login);

        if (!user) {
            throw new UnauthorizedException(
                'Пользователя с таким логином не существует',
            );
        }

        const passwordIsValid = await argon2.verify(
            user.password_hash,
            loginData.password,
        );

        if (!passwordIsValid) {
            throw new UnauthorizedException(
                'Пользователь ввел неверный пароль',
            );
        }

        const tokens = await this.jwtTokenService.createTokens(user);

        return { ...tokens, user: this.toUserResponse(user) };
    }

    async refreshTokens(refreshToken: string): Promise<AuthResponse> {
        const payload =
            await this.jwtTokenService.verifyRefreshToken(refreshToken);
        const tokenUserId =
            await this.refreshTokenService.getRefreshTokenUserId(payload.jti);

        if (tokenUserId !== payload.sub) {
            throw new UnauthorizedException('Refresh token is not active');
        }

        const user = await this.authRepo.findUserById(payload.sub);

        if (!user) {
            throw new UnauthorizedException('User no longer exists');
        }

        await this.refreshTokenService.revokeRefreshToken(payload.jti);

        const tokens = await this.jwtTokenService.createTokens(user);

        return { ...tokens, user: this.toUserResponse(user) };
    }

    async getProfile(userId: number): Promise<UserResponse> {
        const user = await this.authRepo.findUserById(userId);

        if (!user) {
            throw new UnauthorizedException('User no longer exists');
        }

        return this.toUserResponse(user);
    }

    async getSubordinates(userId: number): Promise<UserResponse[]> {
        const users = await this.authRepo.findSubordinates(userId);

        return users.map((user) => this.toUserResponse(user));
    }

    async logout(refreshToken: string): Promise<void> {
        const payload =
            await this.jwtTokenService.verifyRefreshToken(refreshToken);

        await this.refreshTokenService.revokeRefreshToken(payload.jti);
    }
}

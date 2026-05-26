import {
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { AuthRepository } from './auth.repo';
import { RegisterDto } from './dto/register.dto';
import { UserEntity } from './entities/user.entity';
import * as argon2 from 'argon2';
import { Tokens } from './jwt/jwt.types';
import { JwtTokenService } from './jwt/jwt-token.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenService } from './jwt/refresh-token.service';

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

    async registerUser(registerData: RegisterDto): Promise<Tokens> {
        const existsUser = await this.authRepo.findUserByLogin(
            registerData.login,
        );

        if (existsUser) {
            throw new ConflictException('User with this login already exists');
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
        });

        return this.jwtTokenService.createTokens(user);
    }

    async loginUser(loginData: LoginDto): Promise<Tokens> {
        const user = await this.authRepo.findUserByLogin(loginData.login);

        if (!user) {
            throw new UnauthorizedException('Invalid login or password');
        }

        const passwordIsValid = await argon2.verify(
            user.password_hash,
            loginData.password,
        );

        if (!passwordIsValid) {
            throw new UnauthorizedException('Invalid login or password');
        }

        return this.jwtTokenService.createTokens(user);
    }

    async refreshTokens(refreshToken: string): Promise<Tokens> {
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

        return this.jwtTokenService.createTokens(user);
    }

    async logout(refreshToken: string): Promise<void> {
        const payload =
            await this.jwtTokenService.verifyRefreshToken(refreshToken);

        await this.refreshTokenService.revokeRefreshToken(payload.jti);
    }
}

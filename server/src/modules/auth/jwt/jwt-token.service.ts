import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserEntity } from '../entities/user.entity';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { ACCESS_TOKEN_EXPIRE, REFRESH_TOKEN_EXPIRE } from './jwt.constant';
import { AccessTokenPayload, RefreshTokenPayload, Tokens } from './jwt.types';
import { RefreshTokenService } from './refresh-token.service';

@Injectable()
export class JwtTokenService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly config: ConfigService,
        private readonly refreshTokenService: RefreshTokenService,
    ) {}

    async createTokens(user: UserEntity): Promise<Tokens> {
        const access_payload: AccessTokenPayload = {
            sub: user.id,
            login: user.login,
            role: user.role?.name ?? null,
        };

        const refresh_payload: RefreshTokenPayload = {
            ...access_payload,
            jti: uuidv4(),
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(access_payload, {
                secret: this.config.get<string>('jwt.access_secret'),
                expiresIn: ACCESS_TOKEN_EXPIRE,
            }),
            this.jwtService.signAsync(refresh_payload, {
                secret: this.config.get<string>('jwt.refresh_secret'),
                expiresIn: REFRESH_TOKEN_EXPIRE,
            }),
        ]);

        await this.refreshTokenService.saveRefreshToken(
            refresh_payload.jti,
            user.id,
        );

        return { accessToken, refreshToken };
    }

    async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
        try {
            return await this.jwtService.verifyAsync<AccessTokenPayload>(
                token,
                {
                    secret: this.config.get<string>('jwt.access_secret'),
                },
            );
        } catch {
            throw new UnauthorizedException('Invalid access token');
        }
    }

    async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
        try {
            return await this.jwtService.verifyAsync<RefreshTokenPayload>(
                token,
                {
                    secret: this.config.get<string>('jwt.refresh_secret'),
                },
            );
        } catch {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }
}

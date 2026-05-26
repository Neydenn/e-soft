import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REFRESH_TOKEN_TTL_SECONDS } from './jwt.constant';

@Injectable()
export class RefreshTokenService {
    constructor(
        @Inject('REDIS_CLIENT')
        private readonly redis: Redis,
    ) {}

    private getRefreshKey(jti: string): string {
        return `refresh:${jti}`;
    }

    async saveRefreshToken(jti: string, userId: number): Promise<void> {
        await this.redis.set(
            this.getRefreshKey(jti),
            String(userId),
            'EX',
            REFRESH_TOKEN_TTL_SECONDS,
        );
    }

    async isRefreshTokenActive(jti: string): Promise<boolean> {
        const result = await this.redis.exists(this.getRefreshKey(jti));

        return result === 1;
    }

    async getRefreshTokenUserId(jti: string): Promise<number | null> {
        const userId = await this.redis.get(this.getRefreshKey(jti));

        if (!userId) {
            return null;
        }

        const parsedUserId = Number(userId);

        return Number.isNaN(parsedUserId) ? null : parsedUserId;
    }

    async revokeRefreshToken(jti: string): Promise<void> {
        await this.redis.del(this.getRefreshKey(jti));
    }
}

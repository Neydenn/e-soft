import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthRepository } from '../auth.repo';
import { AccessTokenPayload } from './jwt.types';
import { JwtTokenService } from './jwt-token.service';

export interface AuthenticatedRequest extends Request {
    user?: AccessTokenPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private readonly jwtTokenService: JwtTokenService,
        private readonly authRepo: AuthRepository,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context
            .switchToHttp()
            .getRequest<AuthenticatedRequest>();
        const token = this.extractTokenFromHeader(request);

        if (!token) {
            throw new UnauthorizedException('Access token is missing');
        }

        const payload = await this.jwtTokenService.verifyAccessToken(token);
        const user = await this.authRepo.findUserById(payload.sub);

        if (!user) {
            throw new UnauthorizedException('User no longer exists');
        }

        request.user = payload;

        return true;
    }

    private extractTokenFromHeader(request: Request): string | null {
        const authHeader = request.headers.authorization;

        if (!authHeader) {
            return null;
        }

        const [type, token] = authHeader.split(' ');

        if (type !== 'Bearer' || !token) {
            return null;
        }

        return token;
    }
}

import {Body, Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException, UseGuards} from '@nestjs/common';
import type { Request, Response } from 'express';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from './auth.service';
import { REFRESH_TOKEN_TTL_SECONDS } from './jwt/jwt.constant';
import { JwtAuthGuard } from './jwt/jwt-auth.guard';
import type { AuthenticatedRequest } from './jwt/jwt-auth.guard';

const REFRESH_COOKIE_NAME = 'refreshToken';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login')
    @HttpCode(200)
    async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) response: Response) {
        const auth = await this.authService.loginUser(loginDto);
        this.setRefreshCookie(response, auth.refreshToken);

        return {
            accessToken: auth.accessToken,
            user: auth.user,
        };
    }

    @Post('register')
    @HttpCode(200)
    async register(@Body() registerDto: RegisterDto, @Res({ passthrough: true }) response: Response) {
        const auth = await this.authService.registerUser(registerDto);
        this.setRefreshCookie(response, auth.refreshToken);

        return {
            accessToken: auth.accessToken,
            user: auth.user,
        };
    }

    @Post('refresh')
    @HttpCode(200)
    async refresh(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
        const auth = await this.authService.refreshTokens(
            this.getRefreshCookie(request),
        );
        this.setRefreshCookie(response, auth.refreshToken);

        return {
            accessToken: auth.accessToken,
            user: auth.user,
        };
    }

    @Post('logout')
    @HttpCode(204)
    async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<void> {
        const refreshToken = this.getRefreshCookie(request, false);

        if (refreshToken) {
            await this.authService.logout(refreshToken);
        }

        response.clearCookie(REFRESH_COOKIE_NAME);
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    me(@Req() request: AuthenticatedRequest) {
        return this.authService.getProfile(request.user!.sub);
    }

    private setRefreshCookie(response: Response, refreshToken: string): void {
        response.cookie(REFRESH_COOKIE_NAME, refreshToken, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
        });
    }

    private getRefreshCookie(request: Request): string;
    private getRefreshCookie(request: Request, required: false): string | null;
    private getRefreshCookie(request: Request, required = true): string | null {
        const cookieHeader = request.headers.cookie;

        if (!cookieHeader) {
            if (required) {
                throw new UnauthorizedException('Refresh token is missing');
            }

            return null;
        }

        const cookie = cookieHeader
            .split(';')
            .map((item) => item.trim())
            .find((item) => item.startsWith(`${REFRESH_COOKIE_NAME}=`));

        if (!cookie) {
            if (required) {
                throw new UnauthorizedException('Refresh token is missing');
            }

            return null;
        }

        return decodeURIComponent(cookie.split('=')[1]);
    }
}

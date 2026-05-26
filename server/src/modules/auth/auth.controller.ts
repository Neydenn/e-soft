import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from './auth.service';
import { Tokens } from './jwt/jwt.types';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login')
    @HttpCode(200)
    login(@Body() loginDto: LoginDto): Promise<Tokens> {
        return this.authService.loginUser(loginDto);
    }

    @Post('register')
    @HttpCode(200)
    register(@Body() registerDto: RegisterDto): Promise<Tokens> {
        return this.authService.registerUser(registerDto);
    }

    @Post('refresh')
    @HttpCode(200)
    refresh(@Body() refreshTokenDto: RefreshTokenDto): Promise<Tokens> {
        return this.authService.refreshTokens(refreshTokenDto.refreshToken);
    }

    @Post('logout')
    @HttpCode(204)
    async logout(@Body() refreshTokenDto: RefreshTokenDto): Promise<void> {
        await this.authService.logout(refreshTokenDto.refreshToken);
    }
}

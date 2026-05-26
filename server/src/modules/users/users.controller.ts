import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { JwtAuthGuard } from '../auth/jwt/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/jwt/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
    constructor(private readonly authService: AuthService) {}

    @Get('subordinates')
    findSubordinates(@Req() request: AuthenticatedRequest) {
        return this.authService.getSubordinates(request.user!.sub);
    }
}
